import { Suspense } from "react";

import { TripFormBasic } from "./trip-form-basic";
import { TripSearch } from "./trip-search";

// The search bar needs JavaScript; without it the plain GET form submits the same parameters.
export function TripForm() {
  return (
    <>
      <div className="[@media(scripting:none)]:hidden">
        <Suspense fallback={<div aria-hidden className="h-[330px] rounded-3xl bg-card/70 lg:h-[76px] lg:rounded-full" />}>
          <TripSearch />
        </Suspense>
      </div>
      <noscript>
        <div className="rounded-3xl bg-card p-5">
          <TripFormBasic />
        </div>
      </noscript>
    </>
  );
}
