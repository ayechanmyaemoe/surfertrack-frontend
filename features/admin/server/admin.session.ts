import "server-only";

import type { NextRequest } from "next/server";
import { z } from "zod";
import { withAuthenticatedSession } from "@/features/auth/server/session";
import { expressAuth, SessionError } from "@/features/auth/server/express-auth";
import { adminManagementInputSchema, adminOverviewSchema } from "../schemas/admin.schema";

const messageResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({ message: z.string() }),
});

export function adminSession(request: NextRequest) {
  return withAuthenticatedSession(request, async ({ user, accessToken }) => {
    if (user.role !== "ADMIN") throw new SessionError(403, "FORBIDDEN");
    const text = await request.text();
    if (text.length > 16384) throw new SessionError(413, "INVALID_REQUEST");
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      throw new SessionError(400, "VALIDATION_ERROR");
    }

    const parsedInput = adminManagementInputSchema.safeParse(body);
    if (!parsedInput.success) throw new SessionError(400, "VALIDATION_ERROR");
    const input = parsedInput.data;
    const result = await expressAuth("/api/admin/management", input, accessToken);

    if (input.action === "overview") {
      const parsed = adminOverviewSchema.safeParse(result);
      if (!parsed.success) throw new SessionError(502, "INVALID_RESPONSE");
      return parsed.data;
    }

    if (input.action === "create-provider" || input.action === "update-provider") {
      const parsed = z.object({
        success: z.literal(true),
        data: z.object({ provider: z.object({ id: z.string().uuid(), name: z.string(), isActive: z.boolean() }) }),
      }).safeParse(result);
      if (!parsed.success || (input.action === "update-provider" && parsed.data.data.provider.id !== input.providerId)) {
        throw new SessionError(502, "INVALID_RESPONSE");
      }
      return parsed.data;
    }

    const parsed = messageResponseSchema.safeParse(result);
    if (!parsed.success) throw new SessionError(502, "INVALID_RESPONSE");
    return parsed.data;
  });
}
