"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

import { listDestinations } from "../destinations-repo";
import { generateDestination, MODEL, type Generation } from "../generation/generate";
import { slugify } from "../generation/validate";
import { placeholderRates } from "../rates";
import { getRates } from "../rates-live";

type State = { error: string | null };
type Client = Awaited<ReturnType<typeof createClient>>;

const placeSchema = z.string().trim().regex(/^[\p{L}\p{M} .,'-]{2,60}$/u);

const FAILED = "We couldn't get reliable prices. Please try again.";
const CLAIM_MESSAGES: Record<string, string> = {
  in_progress: "Someone is already adding this place. Try again in a few minutes.",
  user_limit: "You've added 3 places today. Try again tomorrow.",
  global_limit: "We've hit today's limit. Try again tomorrow.",
};
const VERDICT_MESSAGES = {
  country: "Name a city or island, not a country.",
  domestic: "Only trips outside the Philippines for now.",
  not_a_place: "We couldn't find that place.",
  ok: FAILED,
};

const open = (id: string) => `/?dest=${id}#search`;
// "Da Nang", "da-nang" and "Danang" are one place.
const spelling = (slug: string) => slug.replaceAll("-", "");

async function storedCountry(supabase: Client, id: string): Promise<string | null> {
  const { data, error } = await supabase.from("destinations").select("country_code").eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not look up ${id}: ${error.message}`);
  return data?.country_code ?? null;
}

/** Stores a researched place without ever overwriting one. Returns the id to open. */
async function store(supabase: Client, found: Extract<Generation, { ok: true }>, userId: string): Promise<string> {
  const { countryCode, data } = found;
  let id = data.id;
  const existing = await storedCountry(supabase, id);
  if (existing === countryCode) return id;
  if (existing !== null) {
    // Another country has a place with this name.
    id = `${data.id.slice(0, 57)}-${countryCode.toLowerCase()}`;
    if ((await storedCountry(supabase, id)) !== null) return id;
  }

  const { error } = await createAdminClient()
    .from("destinations")
    .insert({
      id,
      name: data.name,
      country_code: countryCode,
      // Plain objects from our validator are valid JSON.
      data: JSON.parse(JSON.stringify({ ...data, id })) as NonNullable<Json>,
      requested_by: userId,
    });
  // 23505: someone else stored it while we were researching.
  if (error && error.code !== "23505") throw new Error(`Could not store ${id}: ${error.message}`);
  updateTag("destinations");
  return id;
}

/** Researches a place we do not have yet. Paid per call, so it is limited per user and per day. */
export async function addDestination(_previous: State, formData: FormData): Promise<State> {
  const place = placeSchema.safeParse(formData.get("place")).data;
  const slug = place ? slugify(place).slice(0, 60) : "";
  const key = spelling(slug);
  if (!place || key.length < 2) return { error: "Type the name of a city or island." };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims.sub;
  if (!userId) redirect(`/auth/login?next=${encodeURIComponent("/new")}`);

  const known = (await listDestinations()).find(({ id }) => spelling(id) === key);
  if (known) redirect(open(known.id));

  const apiKey = process.env["OPEN_API_KEY"];
  if (!apiKey || !process.env["SUPABASE_SECRET_KEY"]) {
    console.error("Cannot add destinations: OPEN_API_KEY or SUPABASE_SECRET_KEY is not set");
    return { error: FAILED };
  }

  // On fallback rates most currencies are missing, so a paid answer would be thrown away.
  const rates = await getRates();
  if (rates === placeholderRates) return { error: "Exchange rates are unavailable right now. Please try again later." };

  const { data: claim, error } = await supabase.rpc("claim_destination_request", { p_slug: key });
  if (error || claim !== "ok") {
    if (error) console.error("Could not claim a destination request:", error.message);
    return { error: CLAIM_MESSAGES[claim ?? ""] ?? FAILED };
  }

  let id: string;
  try {
    const currencies = new Set(Object.keys(rates));
    const found = await generateDestination(place, { apiKey, model: MODEL, currencies });
    if (!found.ok) {
      if (found.reason === "rejected") return { error: VERDICT_MESSAGES[found.verdict] };
      console.error(`Generating ${slug} failed: ${found.detail}`);
      return { error: FAILED };
    }
    id = await store(supabase, found, userId);
  } catch (failure) {
    console.error(`Adding ${slug} failed:`, failure);
    return { error: FAILED };
  } finally {
    await supabase.rpc("finish_destination_request", { p_slug: key });
  }
  redirect(open(id));
}
