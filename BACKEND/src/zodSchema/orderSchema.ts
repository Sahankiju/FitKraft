import { z } from "zod";

export const createOrderSchema = z.object({
  shipping_address: z.string().trim().min(5).max(256),
  payment_method: z.enum(["khalti", "cod","esewa"]),
});

export const orderIdSchema = z.string().uuid().transform((v) => v.toLowerCase());

export const FULFILLMENT_STAGES = ["received", "in_progress", "ready", "out_for_delivery", "delivered"] as const;

export const updateFulfillmentSchema = z.object({
  fulfillment_status: z.string().min(1).max(32),
});

export type UpdateFulfillment = z.infer<typeof updateFulfillmentSchema>;

export type CreateOrder = z.infer<typeof createOrderSchema>;

