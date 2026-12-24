import { z } from "zod";

export const BUSINESS_TYPES = [
  "All-in-one ecommerce",
  "Health and wellness",
  "Cosmetics and body care",
  "Food and beverage",
  "Fashion and accessories",
  "Furniture and decor",
  "Electronics and tech",
  "Farming and agriculture",
  "Pet supplies",
  "Media (books and games)",
  "Handmade items",
  "Other",
] as const;
const businessTypeFormSchema = z.string().refine(
  value => BUSINESS_TYPES.some(category => category === value),
  "Choose a business category.",
);

// Matches Express: trim, nullable fields, name <=120, phone <=32; no phone-format restriction.
export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(1).max(120).nullable().optional(),
  phone: z.string().trim().min(1).max(32).nullable().optional(),
  businessName: z.string().trim().min(1).max(120).nullable().optional(),
  pickupAddress: z.string().trim().min(1).max(500).nullable().optional(),
  operationTownshipId: z.string().uuid().nullable().optional(),
  businessType: z.enum(BUSINESS_TYPES).nullable().optional(),
}).strict().refine((value) => Object.keys(value).length > 0);
export const profileFormSchema = z.object({ fullName: z.string().trim().max(120, "Use no more than 120 characters."), phone: z.string().trim().max(32, "Use no more than 32 characters.") }).strict();
export type ProfileFormValues = z.infer<typeof profileFormSchema>;
export type ProfileUpdateValues = ProfileFormValues & {
  businessName?: string;
  pickupAddress?: string;
  operationTownshipId?: string;
  businessType?: string;
};
const requiredIdentity = {
  fullName: z.string().trim().min(1, "Enter your name.").max(120, "Use no more than 120 characters."),
  phone: z.string().trim().min(1, "Enter your phone number.").max(32, "Use no more than 32 characters."),
};
export const contactProfileSetupSchema = z.object(requiredIdentity).strict();
export const smeProfileSetupSchema = contactProfileSetupSchema.extend({
  businessName: z.string().trim().min(1, "Enter your business name.").max(120, "Use no more than 120 characters."),
  pickupAddress: z.string().trim().min(1, "Enter your pickup address.").max(500, "Use no more than 500 characters."),
  operationTownshipId: z.string().uuid("Choose an operation township."),
  businessType: businessTypeFormSchema,
}).strict();
export type ContactProfileSetupValues = z.infer<typeof contactProfileSetupSchema>;
export type SmeProfileSetupValues = z.infer<typeof smeProfileSetupSchema>;
