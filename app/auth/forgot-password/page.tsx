import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { AuthShell } from "@/components/auth-shell";

export default function Page() {
  return (
    <AuthShell title="Forgot your password?">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
