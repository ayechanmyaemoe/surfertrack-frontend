import type { NextRequest } from "next/server";
import { adminSession } from "@/features/admin/server/admin.session";

export function POST(request: NextRequest) {
  return adminSession(request);
}
