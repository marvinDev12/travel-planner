import { Suspense } from "react";

import { LoginForm } from "@/components/login-form";
import { AuthShell } from "@/components/auth-shell";

export default function Page() {
  return (
    <AuthShell title="Welcome back" subtitle="Enter your email below to login to your account">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
