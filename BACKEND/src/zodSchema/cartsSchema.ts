
import { z } from "zod";

export const addCartItemSchema = z.object({
  product_id: z.string().uuid(),

  quantity: z.number().int().positive().default(1),

  selected_customisation: z.record(
    z.string().uuid(),
    z.array(z.string().uuid())
  ).default({}),

  measurement_profile_id: z.string().uuid().nullable().optional(),

  note: z.string().max(1000).nullable().optional(),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().positive(),
});

export type UpdateCartItem = z.infer<
  typeof updateCartItemSchema
>;

export type AddCartItem = z.infer<typeof addCartItemSchema>;
