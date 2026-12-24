"use client";

import { Button } from "@/components/ui/button";
import { useVerifyEmail } from "../hooks/use-verify-email";
import { ResendVerificationForm } from "./resend-verification-form";

export function VerifyEmailPanel() {
  const verification = useVerifyEmail();
  if (verification.status === "success") {
    return <p role="status">Your email is verified. Taking you to finish setting up your profile…</p>;
  }
  return (
    <div className="space-y-5">
      <p>Confirm your email address to finish setting up your account.</p>
      {verification.error && <p role="alert" className="text-body-sm text-destructive">{verification.error}</p>}
      {verification.status === "pending" && <p role="status">Verifying your email…</p>}
      <Button className="min-h-10 w-full" disabled={!verification.canVerify} onClick={verification.verify}>Verify my email</Button>
      {verification.status === "error" && <ResendVerificationForm />}
    </div>
  );
}
