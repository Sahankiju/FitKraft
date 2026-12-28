
import {
  pgTable,
  uuid,
  integer,
  json,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { carts } from "./carts";
import { product } from "./product_schema";

export const cart_items = pgTable("cart_items", {
  id: uuid("id").primaryKey().defaultRandom(),

  cart_id: uuid("cart_id")
    .notNull()
    .references(() => carts.id, { onDelete: "cascade" }),

  product_id: uuid("product_id")
    .notNull()
    .references(() => product.id, { onDelete: "cascade" }),

  quantity: integer("quantity").notNull().default(1),

  selected_customisation: json("selected_customisation")
    .notNull(),

  measurement_profile_id: uuid("measurement_profile_id"),

  note: text("note"),

  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});
