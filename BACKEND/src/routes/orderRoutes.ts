import { Hono } from "hono";

import {
  createOrder,
  getOrderById,
  getOrders,
  handleOrderError,
  khaltiCallback,
  payOrder,
  verifyOrder,
  getAllOrdersForAdmin,
  updateOrderFulfillment,
  getFulfillmentStages,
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
import { adminOnly } from "../middlewares/admin";
orderRoutes.get("/admin/orders", adminOnly, getAllOrdersForAdmin);
orderRoutes.patch("/admin/orders/:id/fulfillment", adminOnly, updateOrderFulfillment);
orderRoutes.get("/admin/fulfillment-stages", adminOnly, getFulfillmentStages);

export default orderRoutes;
