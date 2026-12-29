import { pgTable, varchar, integer } from "drizzle-orm/pg-core";

export const fulfillment_stage = pgTable("fulfillment_stage", {
  key: varchar("key", { length: 32 }).primaryKey(),
  label: varchar("label", { length: 64 }).notNull(),
  position: integer("position").notNull(),
});