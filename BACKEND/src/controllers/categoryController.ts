import type { Context } from "hono";
import { z } from "zod";
import { categoryServices, CategoryExistsError, CategoryInUseError } from "../services/categoryServices";
import { ImageValidationError } from "../services/productServices";
import { createCategorySchema, updateCategorySchema } from "../zodSchema/categorySchema";

export const getAllCategories = async (c: Context) => {
  return c.json(await categoryServices.getAllCategories());
};

export const createCategory = async (c: Context) => {
  const { image, ...fields } = await c.req.parseBody();

  const result = createCategorySchema.safeParse(fields);
  if (!result.success) {
    return c.json({ message: "validation failed", error: z.treeifyError(result.error) }, 400);
  }
  if (!(image instanceof File)) return c.json({ message: "An image is required" }, 400);

  try {
    return c.json(await categoryServices.createCategory(result.data, image), 201);
  } catch (error) {
    if (error instanceof ImageValidationError) return c.json({ message: error.message }, 400);
    if (error instanceof CategoryExistsError) return c.json({ message: error.message }, 409);
    throw error;
  }
};

export const updateCategory = async (c: Context) => {
  const id = c.req.param("id")!;
  const { image, ...fields } = await c.req.parseBody();

  const result = updateCategorySchema.safeParse(fields);
  if (!result.success) {
    return c.json({ message: "validation failed", error: z.treeifyError(result.error) }, 400);
  }

  try {
    const updated = await categoryServices.updateCategory(
      id,
      result.data,
      image instanceof File ? image : undefined
    );
    if (!updated) return c.json({ message: "Category not found" }, 404);
    return c.json(updated, 200);
  } catch (error) {
    if (error instanceof ImageValidationError) return c.json({ message: error.message }, 400);
    throw error;
  }
};

export const deleteCategory = async (c: Context) => {
  try {
    const deleted = await categoryServices.deleteCategory(c.req.param("id")!);
    if (!deleted) return c.json({ message: "Category not found" }, 404);
    return c.body(null, 204);
  } catch (error) {
    if (error instanceof CategoryInUseError) return c.json({ message: error.message }, 409);
    throw error;
  }
};