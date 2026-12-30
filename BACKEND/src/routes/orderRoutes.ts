import { Hono } from "hono";

import {
  createOrder,
  deleteOrder,
  getOrderById,
  getOrders,
  handleOrderError,
  khaltiCallback,
  payOrder,
  verifyOrder,
  getAllOrdersForAdmin,
  getFulfillmentStages,
  updateOrderFulfillment,
} from "../controllers/orderController";
import { requireAuth, type AuthEnv } from "../middlewares/requireAuth";
import { adminOnly } from "../middlewares/admin";

const orderRoutes = new Hono<AuthEnv>();

orderRoutes.use("/orders/*", requireAuth);
orderRoutes.onError(handleOrderError);

orderRoutes.post("/orders", createOrder);
orderRoutes.get("/orders", getOrders);
orderRoutes.get("/orders/:id", getOrderById);
orderRoutes.delete("/orders/:id", adminOnly, deleteOrder);
orderRoutes.post("/orders/:id/pay", payOrder);
orderRoutes.post("/orders/:id/verify", verifyOrder);

orderRoutes.get("/fulfillment-stages", getFulfillmentStages);

// No login here: nothing is trusted until Khalti's lookup confirms it.
orderRoutes.get("/payments/khalti/callback", khaltiCallback);

orderRoutes.get("/admin/orders", adminOnly, getAllOrdersForAdmin);
orderRoutes.get("/admin/fulfillment-stages", adminOnly, getFulfillmentStages);
orderRoutes.patch("/admin/orders/:id/fulfillment", adminOnly, updateOrderFulfillment);

export default orderRoutes;