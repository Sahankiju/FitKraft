import { z } from "zod";

export const createOrderSchema = z.object({
  shipping_address: z.string().trim().min(5).max(256),
  payment_method: z.enum(["khalti", "cod"]),
});

export const orderIdSchema = z.string().uuid().transform((v) => v.toLowerCase());

export type CreateOrder = z.infer<typeof createOrderSchema>;