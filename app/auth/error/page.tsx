import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";

async function ErrorContent({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      {params?.error ? (
        <p className="text-sm text-muted-foreground">
          Code error: {params.error}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          An unspecified error occurred.
        </p>
      )}
    </>
  );
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>;
}) {
  return (
    <AuthShell title="Something went wrong" subtitle="Sorry about that.">
      <Suspense>
        <ErrorContent searchParams={searchParams} />
      </Suspense>
      <Button asChild variant="cta" size="lg" className="w-full">
        <Link href="/auth/login">Try again</Link>
      </Button>
    </AuthShell>
  );
}
