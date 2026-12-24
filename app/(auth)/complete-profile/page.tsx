import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { ProfileCompletionPage } from "@/features/profile/components/profile-completion-page";

export const metadata: Metadata = {
  title: "Complete your profile | SURFERTrack",
  robots: { index: false, follow: false },
};

export default function CompleteProfileRoute() {
  return (
    <AuthShell title="Complete your profile" description="A few details are needed to set up your workspace.">
      <ProfileCompletionPage />
    </AuthShell>
  );
}
