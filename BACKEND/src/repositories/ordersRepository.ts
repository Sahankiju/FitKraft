import { and, asc, desc, eq, inArray, ne } from "drizzle-orm";

import { db } from "../db/db_connection";
import { carts } from "../db/schema/carts";
import { cart_items } from "../db/schema/cart_items";
import { fulfillment_stage } from "../db/schema/fulfillment_stage";
import { measurement_profiles } from "../db/schema/measurement_profiles";
import { order_item } from "../db/schema/order_item";
import { orders } from "../db/schema/orders";
import { payments } from "../db/schema/payments";
import { product } from "../db/schema/product_schema";

export type OrderLine = {
  cart_item_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  sub_total: number;
  measurement_profile_id: string | null;
  selected_customisation: unknown;
  note: string | null;
};

export const ordersRepository = {
  // Creates the order and empties the cart together.
  // Returns null if the cart changed after it was priced.
  createFromCart: async (
    userId: string,
    details: { shipping_address: string; payment_method: string; status: string },
    lines: OrderLine[]
  ) => {
    return db.transaction(async (tx) => {
      const [cart] = await tx.select().from(carts)
        .where(eq(carts.user_id, userId)).for("update");
      if (!cart) return null;

      const current = await tx.select().from(cart_items)
        .where(eq(cart_items.cart_id, cart.id)).for("update");

      const unchanged =
        current.length === lines.length &&
        lines.every((l) =>
          current.some((c) => c.id === l.cart_item_id && c.quantity === l.quantity)
        );
      if (!unchanged) return null;

      const profileIds = lines.flatMap((l) => l.measurement_profile_id ?? []);
      const profiles = profileIds.length
        ? await tx.select().from(measurement_profiles).where(
            and(
              inArray(measurement_profiles.id, profileIds),
              eq(measurement_profiles.user_id, userId)
            )
          )
        : [];

      const [order] = await tx.insert(orders).values({
        user_id: userId,
        total_amount: lines.reduce((sum, l) => sum + l.sub_total, 0),
        payment_status: "pending",
        ...details,
      }).returning();

      await tx.insert(order_item).values(
        lines.map(({ cart_item_id, ...line }) => ({
          ...line,
          order_id: order!.id,
          measurements:
            profiles.find((p) => p.id === line.measurement_profile_id)?.measurements ?? null,
        }))
      );

      await tx.delete(cart_items).where(eq(cart_items.cart_id, cart.id));
      return order!;
    });
  },

  list: (userId: string) =>
    db.select().from(orders)
      .where(eq(orders.user_id, userId))
      .orderBy(desc(orders.createdAt)),

  listAll: () =>
    db.select().from(orders).orderBy(desc(orders.createdAt)),

  listStages: () =>
    db.select().from(fulfillment_stage).orderBy(asc(fulfillment_stage.position)),

  updateFulfillment: async (orderId: string, status: string) => {
    const [row] = await db.update(orders)
      .set({ fulfillment_status: status, updatedAt: new Date() })
      .where(eq(orders.id, orderId))
      .returning();
    return row ?? null;
  },

  findById: async (orderId: string) => {
    const [row] = await db.select().from(orders).where(eq(orders.id, orderId));
    return row ?? null;
  },

  getItems: (orderId: string) =>
    db.select().from(order_item).where(eq(order_item.order_id, orderId)),

  getPayments: (orderId: string) =>
    db.select().from(payments)
      .where(eq(payments.order_id, orderId))
      .orderBy(desc(payments.createdAt)),

  findPayment: async (pidx: string) => {
    const [row] = await db.select().from(payments).where(eq(payments.pidx, pidx));
    return row ?? null;
  },

  createPayment: (data: typeof payments.$inferInsert) => db.insert(payments).values(data),

  updatePayment: (id: string, status: string, transaction_id: string | null) =>
    db.update(payments)
      .set({ status, transaction_id, updatedAt: new Date() })
      .where(eq(payments.id, id)),

  // Safe to call more than once for the same order.
  markPaid: (orderId: string) =>
    db.update(orders)
      .set({ payment_status: "paid", status: "confirmed", updatedAt: new Date() })
      .where(and(eq(orders.id, orderId), ne(orders.payment_status, "paid"))),

  delete: (orderId: string) =>
    db.delete(orders)
      .where(and(
        eq(orders.id, orderId),
        ne(orders.payment_status, "paid"),
        eq(orders.fulfillment_status, "received")
      ))
      .returning(),
  getItemNames: (orderIds: string[]) =>
    db.select({ order_id: order_item.order_id, name: product.name })
      .from(order_item)
      .leftJoin(product, eq(order_item.product_id, product.id))
      .where(inArray(order_item.order_id, orderIds)),    
};