import { Hono } from "hono";
import { createCategory, deleteCategory, getAllCategories, updateCategory } from "../controllers/categoryController";
import { adminOnly } from "../middlewares/admin";

const categoryRoutes = new Hono();

categoryRoutes.get("/categories", getAllCategories);
categoryRoutes.post("/categories", adminOnly, createCategory);
categoryRoutes.patch("/categories/:id", adminOnly, updateCategory);
categoryRoutes.delete("/categories/:id", adminOnly, deleteCategory);

export default categoryRoutes;