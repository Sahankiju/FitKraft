import { Hono } from "hono";

import {
  createOrder,
  getOrderById,
  getOrders,
  handleOrderError,
  khaltiCallback,
  payOrder,
  verifyOrder,
} from "../controllers/orderController";
import { requireAuth, type AuthEnv } from "../middlewares/requireAuth";

const orderRoutes = new Hono<AuthEnv>();

orderRoutes.use("/orders/*", requireAuth);
orderRoutes.onError(handleOrderError);

orderRoutes.post("/orders", createOrder);
orderRoutes.get("/orders", getOrders);
orderRoutes.get("/orders/:id", getOrderById);
orderRoutes.post("/orders/:id/pay", payOrder);
orderRoutes.post("/orders/:id/verify", verifyOrder);

// No login here: nothing is trusted until Khalti's lookup confirms it.
orderRoutes.get("/payments/khalti/callback", khaltiCallback);

export default orderRoutes;
