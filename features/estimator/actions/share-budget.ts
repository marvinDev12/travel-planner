"use server";

import { randomBytes } from "node:crypto";

import { redirect } from "next/navigation";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

const idSchema = z.uuid();

// Both actions rely on row level security: an update on someone else's budget matches no rows.
async function updateShareToken(formData: FormData, token: (() => string) | null, onlyIfUnshared: boolean) {
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) redirect("/budgets");

  const supabase = await createClient();
  let query = supabase.from("budgets").update({ share_token: token ? token() : null }).eq("id", id.data);
  if (onlyIfUnshared) query = query.is("share_token", null);
  const { error } = await query;
  if (error) throw new Error(`Could not update sharing: ${error.message}`);

  redirect(`/budgets/${id.data}`);
}

/** Creates a share link (192-bit random token). Keeps the existing link if one is already active. */
export async function startSharing(formData: FormData): Promise<void> {
  await updateShareToken(formData, () => randomBytes(24).toString("base64url"), true);
}

/** Turns the share link off. Anyone holding the old link gets a 404. */
export async function stopSharing(formData: FormData): Promise<void> {
  await updateShareToken(formData, null, false);
}
