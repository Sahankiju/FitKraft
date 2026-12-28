import { z } from "zod";

export const createProductSchema = z.object({
  name: z
    .string()
    .min(1, "Product name is required")
    .max(256, "Product name must be at most 256 characters"),

  description: z
    .string()
    .max(256, "Description must be at most 256 characters")
    .optional(),

  price: z.coerce
    .number()
    .int("Price must be an integer")
    .positive("Price must be greater than 0"),

  thumbnail: z
    .string()
    .max(256)
    .optional(),

  category_id: z
    .string()
    .min(1, "Category ID is required"),

  featured: z.coerce
    .boolean()
    .optional(),
});

// thumbnail is left out: it is managed by the image endpoints
export const updateProductSchema = createProductSchema
  .omit({ thumbnail: true })
  .extend({
    featured: z.boolean(),
    is_active: z.boolean(),
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const idSchema = z.uuid();

export type CreateProduct = z.infer<typeof createProductSchema>;
export type UpdateProduct = z.infer<typeof updateProductSchema>;
