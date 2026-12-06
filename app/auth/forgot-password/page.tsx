import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { AuthShell } from "@/components/auth-shell";

export default function Page() {
  return (
    <AuthShell title="Forgot your password?" subtitle="Type in your email and we'll send you a link to reset your password">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
