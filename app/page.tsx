import Link from "next/link";
import { Suspense } from "react";

import { HowItWorks } from "@/components/how-it-works";
import { HeroScene } from "@/components/scenes/hero-scene";
import { SiteHeader } from "@/components/site-header";
import { DestinationCards } from "@/features/estimator/components/destination-cards";
import { TripForm } from "@/features/estimator/components/trip-form";

export default function Home() {
  return (
    <div className="min-h-screen">
      <div className="relative">
        <HeroScene />
        <div className="relative mx-auto w-full max-w-5xl px-5 pb-36 pt-4">
          <SiteHeader />
          <main>
            <h1 className="mx-auto mt-10 max-w-3xl text-balance text-center font-display text-5xl font-extrabold leading-[0.98] tracking-tight lg:mt-16 lg:text-7xl">
              Your next trip, priced in{" "}
              <em className="inline-block animate-bob not-italic text-coral">pesos</em>.
            </h1>
            <p className="mx-auto mt-4 max-w-md text-center text-lg text-foreground/80">
              Pick a place. See the real cost of flights, stays, food and fun before you book a thing.
            </p>
            <div id="search" className="mx-auto mt-8 max-w-4xl scroll-mt-4">
              <TripForm />
              <p className="mt-3 text-center">
                <Link href="/new" className="inline-flex min-h-11 items-center font-semibold underline">
                  Can&apos;t find your place?
                </Link>
              </p>
            </div>
          </main>
        </div>
      </div>
      <div className="mx-auto grid max-w-5xl gap-14 px-5 pb-16 pt-10">
        <Suspense>
          <DestinationCards />
        </Suspense>
        <HowItWorks />
      </div>
    </div>
  );
}
