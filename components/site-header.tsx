import Link from "next/link";
import { Suspense } from "react";

import { AuthButton } from "@/components/auth-button";
import { EnvVarWarning } from "@/components/env-var-warning";
import { hasEnvVars } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="flex min-h-12 items-center justify-between gap-3 text-sm">
      <Link href="/" className="flex min-h-11 items-center font-display text-lg font-bold">
        Travel Planner
      </Link>
      {!hasEnvVars ? (
        <EnvVarWarning />
      ) : (
        <Suspense>
          <AuthButton />
        </Suspense>
      )}
    </header>
  );
}
