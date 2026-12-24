"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { needsProfileCompletion, roleRoutes } from "@/features/auth/role-routes";
import { ProfileCompletionForm } from "./profile-completion-form";

export function ProfileCompletionPage() {
  const session = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (session.status === "unauthenticated") router.replace("/login");
    else if (session.user && !needsProfileCompletion(session.user)) router.replace(roleRoutes[session.user.role]);
  }, [router, session.status, session.user]);

  if (session.status === "loading") return <p role="status">Loading your account…</p>;
  if (session.status === "error") {
    return (
      <div role="alert" className="space-y-4">
        <p>We couldn’t load your account. Try again before completing your profile.</p>
        <Button type="button" variant="outline" onClick={() => void session.retry()}>Retry</Button>
      </div>
    );
  }
  if (!session.user) return <p role="status">Taking you to sign in…</p>;
  if (!needsProfileCompletion(session.user)) return <p role="status">Opening your workspace…</p>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{session.user.role === "SME" ? "Business information" : "Personal information"}</CardTitle>
        <CardDescription>
          {session.user.role === "SME"
            ? "Complete your seller profile before opening your workspace."
            : "Complete your account details before opening your workspace."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ProfileCompletionForm user={session.user} />
      </CardContent>
    </Card>
  );
}
