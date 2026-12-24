import { z } from "zod";

export const createParcelSchema = z.object({
  recipientName: z.string().trim().min(1, "Enter recipient name."),
  phoneNumber: z.string().trim().min(1, "Enter phone number."),
  city: z.string().min(1, "Select city."),
  township: z.string().min(1, "Select township."),
  deliveryAddress: z.string().trim().min(1, "Enter delivery address."),
  weight: z.coerce.number().min(0.1, "Enter weight."),
  codAmount: z.coerce.number().min(0, "Enter COD amount."),
  paymentStatus: z.enum(["COD", "PRE_PAID", "FULL_PAID"]),
  paidAmount: z.preprocess(
    value => value === "" || value === undefined ? undefined : Number(value),
    z.number().min(0).optional(),
  ),
  deliveryNote: z.string().trim().optional(),
}).superRefine((values, context) => {
  if (values.paymentStatus === "PRE_PAID" && (
    values.paidAmount === undefined || values.paidAmount <= 0 || values.paidAmount >= values.codAmount
  )) {
    context.addIssue({
      code: "custom",
      path: ["paidAmount"],
      message: "Enter an amount greater than zero and less than the order amount.",
    });
  }
});

export type CreateParcelFormValues = z.infer<typeof createParcelSchema>;
