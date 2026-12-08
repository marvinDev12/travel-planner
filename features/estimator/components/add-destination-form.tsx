"use client";

import Image from "next/image";
import { useActionState, useState } from "react";

import { washGradient } from "@/components/page-wash";
import airplane from "@/components/scenes/airplane-3d.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

import { addDestination } from "../actions/add-destination";

export function AddDestinationForm() {
  const [state, action, pending] = useActionState(addDestination, { error: null });
  // Controlled, so the name stays after an error (React resets uncontrolled form fields).
  const [place, setPlace] = useState("");

  return (
    <form action={action} className="grid gap-4 rounded-3xl bg-card p-5 ring-1 ring-primary/10">
      <div className="grid gap-2">
        <Label htmlFor="place">City or island abroad</Label>
        <Input
          id="place"
          name="place"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          placeholder="Osaka"
          minLength={2}
          maxLength={60}
          required
        />
      </div>
      <Button type="submit" variant="cta" disabled={pending}>
        Research this place
      </Button>
      <div aria-live="polite">
        {pending ? (
          <div className={cn("grid justify-items-center gap-3 rounded-2xl p-6 text-center", washGradient)}>
            <Image src={airplane} alt="" loading="eager" className="size-20 animate-bob" />
            <p className="font-display text-lg font-bold">Researching prices. This can take a few minutes.</p>
          </div>
        ) : (
          state.error && <p className="text-sm font-semibold text-destructive">{state.error}</p>
        )}
      </div>
    </form>
  );
}
