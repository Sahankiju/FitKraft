import { eq } from "drizzle-orm";
import { db } from "../db/db_connection";
import { category } from "../db/schema/category_schema";
import { product } from "../db/schema/product_schema";

export const categoryRepository = {
  getAllCategories: async () => db.select().from(category),

  getCategoryById: async (id: string) => {
    const [result] = await db.select().from(category).where(eq(category.id, id)).limit(1);
    return result ?? null;
  },

  createCategory: async (data: typeof category.$inferInsert) => {
    const [result] = await db.insert(category).values(data).returning();
    return result;
  },

  updateCategory: async (id: string, data: Partial<typeof category.$inferInsert>) => {
    const [result] = await db
      .update(category)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(category.id, id))
      .returning();
    return result;
  },

  hasProducts: async (id: string) => {
    const rows = await db.select({ id: product.id }).from(product).where(eq(product.category_id, id)).limit(1);
    return rows.length > 0;
  },

  deleteCategory: async (id: string) => db.delete(category).where(eq(category.id, id)),
};