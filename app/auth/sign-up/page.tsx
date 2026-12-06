import { Suspense } from "react";

import { SignUpForm } from "@/components/sign-up-form";
import { AuthShell } from "@/components/auth-shell";

export default function Page() {
  return (
    <AuthShell title="Start planning" subtitle="Create a new account">
      <Suspense>
        <SignUpForm />
      </Suspense>
    </AuthShell>
  );
}
