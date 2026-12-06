import { UpdatePasswordForm } from "@/components/update-password-form";
import { AuthShell } from "@/components/auth-shell";

export default function Page() {
  return (
    <AuthShell title="Choose a new password" subtitle="Please enter your new password below.">
      <UpdatePasswordForm />
    </AuthShell>
  );
}
