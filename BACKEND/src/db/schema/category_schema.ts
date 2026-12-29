import { pgTable, varchar, text, timestamp } from "drizzle-orm/pg-core";

export const category = pgTable("category", {
  id: varchar("id", { length: 256 }).primaryKey(),
  name: varchar("name", { length: 256 }).notNull(),
  description: varchar("description", { length: 256 }),
  // nullable so your existing categories don't break the migration
  image_url: text("image_url"),
  public_id: varchar("public_id", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});