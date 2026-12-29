import { Hono } from "hono";
import { createCategory, deleteCategory, getAllCategories, updateCategory } from "../controllers/categoryController";

const categoryRoutes = new Hono();

categoryRoutes.get("/categories", getAllCategories);
categoryRoutes.post("/categories", createCategory);
categoryRoutes.patch("/categories/:id", updateCategory);
categoryRoutes.delete("/categories/:id", deleteCategory);

export default categoryRoutes;