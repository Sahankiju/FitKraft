import { z } from "zod";

export const MAX_QUANTITY = 100;

// Postgres returns UUIDs in lower case, so lower-case input before comparing.
const uuid = z.string().uuid().transform((value) => value.toLowerCase());

const quantity = z.number().int().positive().max(MAX_QUANTITY);

export const addCartItemSchema = z.object({
  product_id: uuid,

  quantity: quantity.default(1),

  // { [groupId]: optionId[] }
  selected_customisation: z.record(uuid, z.array(uuid).max(50)).default({}),

  measurement_profile_id: uuid.nullable().optional(),

  note: z.string().trim().max(1000).nullable().optional(),
});

export const updateCartItemSchema = z.object({ quantity });

export const cartItemIdSchema = uuid;

export type UpdateCartItem = z.infer<typeof updateCartItemSchema>;

export type AddCartItem = z.infer<typeof addCartItemSchema>;
