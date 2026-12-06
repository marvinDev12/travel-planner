"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import type { Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

import { destinations } from "../data";
import { estimate } from "../engine/estimate";
import { parseTripParams, planHref } from "../params";
import { placeholderRates } from "../rates";

const nameSchema = z.string().trim().min(1).max(100);

// Plain objects from our own code are valid JSON; this only drops the interface-vs-index-signature mismatch.
const toJson = (value: object): NonNullable<Json> =>
  JSON.parse(JSON.stringify(value)) as NonNullable<Json>;

/** Saves the trip described by the submitted form. Recomputes the estimate on the server. */
export async function saveBudget(formData: FormData): Promise<void> {
  const fields = Object.fromEntries(
    [...formData].filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
  const input = parseTripParams(fields);
  const data = input && destinations[input.destination];
  if (!input || !data) redirect("/");

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) {
    redirect(`/auth/login?next=${encodeURIComponent(planHref(input))}`);
  }

  const name = nameSchema.safeParse(fields.name).data ?? `${data.name} trip`;
  const snapshot = estimate(input, data, placeholderRates);
  const { data: saved, error } = await supabase
    .from("budgets")
    .insert({ name, input: toJson(input), snapshot: toJson(snapshot) })
    .select("id")
    .single();
  if (error) throw new Error(`Could not save the budget: ${error.message}`);

  redirect(`/budgets/${saved.id}`);
}
