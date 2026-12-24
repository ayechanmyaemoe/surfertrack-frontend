import type { AuthUser } from "./types/auth.types";
export type UserRole = AuthUser["role"];
export const roleRoutes = { SME: "/seller", OPERATOR: "/operator", RIDER: "/rider", ADMIN: "/admin" } as const satisfies Record<UserRole, string>;
export const roleLabels = { SME: "Seller", OPERATOR: "Operator", RIDER: "Rider", ADMIN: "Admin" } as const satisfies Record<UserRole, string>;

export function needsProfileCompletion(user: AuthUser) {
  if (user.role === "ADMIN") return false;
  if (!user.fullName?.trim() || !user.phone?.trim()) return true;
  if (user.role !== "SME") return false;
  return !user.businessName?.trim()
    || !user.pickupAddress?.trim()
    || !user.operationTownshipId
    || !user.businessType?.trim();
}

export function userLandingRoute(user: AuthUser) {
  return needsProfileCompletion(user) ? "/complete-profile" : roleRoutes[user.role];
}
