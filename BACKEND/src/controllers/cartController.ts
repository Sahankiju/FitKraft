import type { Context } from "hono";
import { z } from "zod";

import type { AuthEnv } from "../middlewares/requireAuth";
import { CartError, cartServices } from "../services/cartServices";
import {
  addCartItemSchema,
  cartItemIdSchema,
  updateCartItemSchema,
} from "../zodSchema/cartsSchema";

type CartContext = Context<AuthEnv>;

const invalid = (c: CartContext, error: z.ZodError) =>
  c.json({ message: "validation failed", error: z.treeifyError(error) }, 400);

// Malformed JSON becomes null, which then fails validation with a 400.
const readJson = (c: CartContext) => c.req.json().catch(() => null);

export const getCart = async (c: CartContext) => {
  return c.json(await cartServices.getCart(c.get("userId")), 200);
};

export const addCartItem = async (c: CartContext) => {
  const result = addCartItemSchema.safeParse(await readJson(c));
  if (!result.success) return invalid(c, result.error);

  const item = await cartServices.addItem(c.get("userId"), result.data);
  return c.json(item, 201);
};

export const updateCartItem = async (c: CartContext) => {
  const id = cartItemIdSchema.safeParse(c.req.param("id"));
  if (!id.success) return invalid(c, id.error);

  const body = updateCartItemSchema.safeParse(await readJson(c));
  if (!body.success) return invalid(c, body.error);

  const item = await cartServices.updateItem(c.get("userId"), id.data, body.data.quantity);
  return c.json(item, 200);
};

export const removeCartItem = async (c: CartContext) => {
  const id = cartItemIdSchema.safeParse(c.req.param("id"));
  if (!id.success) return invalid(c, id.error);

  await cartServices.removeItem(c.get("userId"), id.data);
  return c.body(null, 204);
};

export const clearCart = async (c: CartContext) => {
  await cartServices.clearCart(c.get("userId"));
  return c.body(null, 204);
};

export const handleCartError = (error: Error, c: Context) => {
  if (error instanceof CartError) {
    return c.json({ message: error.message }, error.status);
  }
  console.error(error);
  return c.json({ message: "Internal server error" }, 500);
};
