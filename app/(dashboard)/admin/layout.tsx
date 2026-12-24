import { Suspense } from "react";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { SessionSplash } from "@/features/auth/components/session-splash";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<SessionSplash />}>
      <RoleGuard role="ADMIN">{children}</RoleGuard>
    </Suspense>
  );
}
