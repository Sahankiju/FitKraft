import { integer, json, pgTable, timestamp, uuid, text } from "drizzle-orm/pg-core";
import { product } from "./product_schema";
import { orders } from "./orders";

export const order_item = pgTable("order_item", {
  id: uuid("id").primaryKey().defaultRandom(),
  order_id: uuid("order_id").notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  // "restrict": a product that has been ordered cannot be deleted
  product_id: uuid("product_id").notNull()
    .references(() => product.id, { onDelete: "restrict" }),
  quantity: integer("quantity").notNull().default(1),
  unit_price: integer("unit_price").notNull(),
  sub_total: integer("sub_total").notNull(),
  measurement_profile_id: uuid("measurement_profile_id"),
  // Copy taken at order time, so later profile edits do not change the order
  measurements: json("measurements"),
  selected_customisation: json("selected_customisation").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
