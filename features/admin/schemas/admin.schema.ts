import { z } from "zod";

const uuid = z.string().uuid();

export const adminManagementInputSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("overview"),
    page: z.number().int().min(1).optional(),
    pageSize: z.number().int().min(10).max(100).optional(),
    search: z.string().trim().max(120).optional(),
  }).strict(),
  z.object({ action: z.literal("create-provider"), name: z.string().trim().min(1).max(120) }).strict(),
  z.object({
    action: z.literal("update-provider"),
    providerId: uuid,
    name: z.string().trim().min(1).max(120).optional(),
    isActive: z.boolean().optional(),
  }).strict().refine(input => input.name !== undefined || input.isActive !== undefined),
  z.object({ action: z.literal("delete-provider"), providerId: uuid }).strict(),
  z.object({
    action: z.literal("create-account"),
    email: z.string().trim().email().max(254),
    role: z.enum(["SME", "OPERATOR", "RIDER"]),
    fullName: z.string().trim().min(1).max(120).optional(),
    phone: z.string().trim().min(1).max(32).optional(),
  }).strict(),
  z.object({
    action: z.literal("update-account"),
    accountId: uuid,
    email: z.string().trim().email().max(254).optional(),
    role: z.enum(["SME", "OPERATOR", "RIDER"]).optional(),
    fullName: z.string().trim().min(1).max(120).nullable().optional(),
    phone: z.string().trim().min(1).max(32).nullable().optional(),
  }).strict().refine(input =>
    input.email !== undefined || input.role !== undefined || input.fullName !== undefined || input.phone !== undefined,
  ),
  z.object({ action: z.literal("delete-account"), accountId: uuid }).strict(),
  z.object({ action: z.literal("assign-operator"), operatorId: uuid, providerId: uuid.nullable() }).strict(),
  z.object({ action: z.literal("set-account-suspended"), accountId: uuid, suspended: z.boolean() }).strict(),
]);

export const adminOverviewSchema = z.object({
  success: z.literal(true),
  data: z.object({
    users: z.array(z.object({
      id: uuid,
      role: z.enum(["SME", "OPERATOR", "RIDER", "ADMIN"]),
      fullName: z.string().nullable(),
      phone: z.string().nullable(),
      providerId: uuid.nullable(),
      provider: z.object({ id: uuid, name: z.string(), isActive: z.boolean() }).nullable(),
      email: z.string().email(),
      emailVerified: z.boolean(),
      isSuspended: z.boolean(),
      createdAt: z.string().datetime(),
    })),
    providers: z.array(z.object({
      id: uuid,
      name: z.string(),
      isActive: z.boolean(),
      createdAt: z.string().datetime(),
      operatorCount: z.number().int().nonnegative(),
      orderCount: z.number().int().nonnegative(),
    })),
    pagination: z.object({
      page: z.number().int().positive(),
      pageSize: z.number().int().positive(),
      total: z.number().int().nonnegative(),
      totalPages: z.number().int().nonnegative(),
    }),
  }),
});

export type AdminUser = z.infer<typeof adminOverviewSchema>["data"]["users"][number];
export type AdminProvider = z.infer<typeof adminOverviewSchema>["data"]["providers"][number];
