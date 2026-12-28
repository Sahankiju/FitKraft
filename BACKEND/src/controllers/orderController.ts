import type { Context } from "hono";
import { z } from "zod";

import type { AuthEnv } from "../middleware/requireAuth";
import { OrderError, orderServices } from "../services/orderServices";
import { createOrderSchema, orderIdSchema } from "../zodSchema/orderSchema";

type OrderContext = Context<AuthEnv>;

const invalid = (c: OrderContext, error: z.ZodError) =>
  c.json({ message: "validation failed", error: z.treeifyError(error) }, 400);

export const createOrder = async (c: OrderContext) => {
  const body = createOrderSchema.safeParse(await c.req.json().catch(() => null));
  if (!body.success) return invalid(c, body.error);

  return c.json(await orderServices.create(c.get("userId"), body.data), 201);
};

export const getOrders = async (c: OrderContext) =>
  c.json(await orderServices.list(c.get("userId")), 200);

export const getOrderById = async (c: OrderContext) => {
  const id = orderIdSchema.safeParse(c.req.param("id"));
  if (!id.success) return invalid(c, id.error);
  return c.json(await orderServices.get(c.get("userId"), id.data), 200);
};

export const payOrder = async (c: OrderContext) => {
  const id = orderIdSchema.safeParse(c.req.param("id"));
  if (!id.success) return invalid(c, id.error);
  return c.json(await orderServices.pay(c.get("userId"), id.data), 200);
};

export const verifyOrder = async (c: OrderContext) => {
  const id = orderIdSchema.safeParse(c.req.param("id"));
  if (!id.success) return invalid(c, id.error);
  return c.json(await orderServices.verify(c.get("userId"), id.data), 200);
};

export const khaltiCallback = async (c: OrderContext) => {
  const pidx = c.req.query("pidx");
  if (!pidx) return c.json({ message: "pidx is required" }, 400);

  const result = await orderServices.handleCallback(pidx);

  const frontend = process.env.FRONTEND_URL;
  return frontend
    ? c.redirect(`${frontend}/orders/${result.order_id}`)
    : c.json(result, 200);
};

export const handleOrderError = (error: Error, c: Context) => {
  if (error instanceof OrderError) {
    return c.json({ message: error.message, order_id: error.order_id }, error.status);
  }
  console.error(error);
  return c.json({ message: "Internal server error" }, 500);
};
