import Link from "next/link";

import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";

export default function Page() {
  return (
    <AuthShell title="Check your email" subtitle="Thank you for signing up!">
      <p className="text-sm text-muted-foreground">
        You&apos;ve successfully signed up. Please check your email to confirm
        your account before signing in.
      </p>
      <Button asChild variant="cta" size="lg" className="w-full">
        <Link href="/">Back to home</Link>
      </Button>
    </AuthShell>
  );
}
