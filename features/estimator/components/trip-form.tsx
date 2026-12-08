import { Suspense } from "react";

import { listDestinations } from "../destinations-repo";
import { TripFormBasic } from "./trip-form-basic";
import { TripSearch } from "./trip-search";

const placeholder = <div aria-hidden className="h-[330px] rounded-3xl bg-card/70 lg:h-[76px] lg:rounded-full" />;

// The search bar needs JavaScript; without it the plain GET form submits the same parameters.
async function Forms() {
  const destinations = await listDestinations();
  return (
    <>
      <div className="[@media(scripting:none)]:hidden">
        <Suspense fallback={placeholder}>
          <TripSearch destinations={destinations} />
        </Suspense>
      </div>
      <noscript>
        <div className="rounded-3xl bg-card p-5">
          <TripFormBasic destinations={destinations} />
        </div>
      </noscript>
    </>
  );
}

export function TripForm() {
  return (
    <Suspense fallback={placeholder}>
      <Forms />
    </Suspense>
  );
}
