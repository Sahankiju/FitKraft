import { Hono } from "hono";

import {
  addCartItem,
  clearCart,
  getCart,
  handleCartError,
  removeCartItem,
  updateCartItem,
} from "../controllers/cartController";
import { requireAuth, type AuthEnv } from "../middlewares/requireAuth";

const cartRoutes = new Hono<AuthEnv>();

// Scoped to /cart so it does not protect your other routes.
cartRoutes.use("/cart/*", requireAuth);
cartRoutes.onError(handleCartError);

cartRoutes.get("/cart", getCart);
cartRoutes.delete("/cart", clearCart);
cartRoutes.post("/cart/items", addCartItem);
cartRoutes.patch("/cart/items/:id", updateCartItem);
cartRoutes.delete("/cart/items/:id", removeCartItem);

export default cartRoutes;
