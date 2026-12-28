import { integer, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { orders } from "./orders";

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  order_id: uuid("order_id").notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  pidx: varchar("pidx", { length: 256 }).notNull().unique(),
  payment_url: text("payment_url").notNull(),
  amount: integer("amount").notNull(), // paisa
  status: varchar("status", { length: 64 }).notNull().default("Initiated"),
  transaction_id: varchar("transaction_id", { length: 256 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
