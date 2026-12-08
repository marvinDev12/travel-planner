import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PageWash } from "@/components/page-wash";
import { SiteHeader } from "@/components/site-header";
import { AddDestinationForm } from "@/features/estimator/components/add-destination-form";
import { createClient } from "@/lib/supabase/server";

// Research runs inside the form's server action; its own deadline is 270 s.
export const maxDuration = 300;

async function SignedInForm() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect(`/auth/login?next=${encodeURIComponent("/new")}`);
  return <AddDestinationForm />;
}

export default function NewDestinationPage() {
  return (
    <PageWash>
      <div className="mx-auto w-full max-w-md px-5 pt-4">
        <SiteHeader />
      </div>
      <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-5">
        <h1 className="font-display text-3xl font-bold">Add a place</h1>
        <p>We research its prices on the web. They are estimates that nobody has checked yet.</p>
        <Suspense fallback={<p>Loading...</p>}>
          <SignedInForm />
        </Suspense>
      </main>
    </PageWash>
  );
}
