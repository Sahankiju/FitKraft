import type { Context } from "hono";
import { z } from "zod";
import { ImageValidationError, productServices } from "../services/productServices";
import {
    createProductSchema,
    idSchema,
    updateProductSchema,
} from "../zodSchema/productSchema";

// Returns the route param only if it is a valid UUID
const getUuidParam = (c: Context, name: string) => {
    const result = idSchema.safeParse(c.req.param(name));
    return result.success ? result.data : null;
};

const getImageFiles = (value: unknown): File[] =>
    (Array.isArray(value) ? value : [value]).filter(
        (file): file is File => file instanceof File
    );

export const getProducts = async (c: Context) => {
    // Logic to fetch all products from the database
    const featured = c.req.query("featured");
    const limit = Math.min(Math.max(Number(c.req.query("limit")) || 10, 1), 100);
    const products = await productServices.getProducts({ featured:featured==="true"?true:undefined, limit });
    return c.json(products);
}

export const getProductById = async (c: Context) => {
    const id = getUuidParam(c, "id");
    if (!id) return c.json({ message: "Invalid product ID" }, 400);

    const product = await productServices.getProductById(id);
    if (!product) return c.json({ message: "Product not found" }, 404);

    return c.json(product, 200);
};

export const createProduct = async (c: Context) => {
    const body = await c.req.parseBody({ all: true });

    // Separate images from product data
    const { images: files, ...productData } = body;

    const result = createProductSchema.safeParse(productData);
    if (!result.success) {
        return c.json({
            message: "validation failed",
            error: z.treeifyError(result.error)
        }, 400);
    }

    try {
        const newProduct = await productServices.createProduct(
            result.data,
            getImageFiles(files)
        );
        return c.json(newProduct, 201);
    } catch (error) {
        if (error instanceof ImageValidationError) {
            return c.json({ message: error.message }, 400);
        }
        throw error;
    }
};

export const updateProduct = async (c: Context) => {
    const id = getUuidParam(c, "id");
    if (!id) return c.json({ message: "Invalid product ID" }, 400);

    const body = await c.req.json().catch(() => null);
    const result = updateProductSchema.safeParse(body);
    if (!result.success) {
        return c.json({
            message: "validation failed",
            error: z.treeifyError(result.error)
        }, 400);
    }

    const product = await productServices.updateProduct(id, result.data);
    if (!product) return c.json({ message: "Product not found" }, 404);

    return c.json(product, 200);
};

export const deleteProduct = async (c: Context) => {
    const id = getUuidParam(c, "id");
    if (!id) return c.json({ message: "Invalid product ID" }, 400);

    const deleted = await productServices.deleteProduct(id);
    if (!deleted) return c.json({ message: "Product not found" }, 404);

    return c.body(null, 204);
};

export const addProductImages = async (c: Context) => {
    const id = getUuidParam(c, "id");
    if (!id) return c.json({ message: "Invalid product ID" }, 400);

    const body = await c.req.parseBody({ all: true });
    const files = getImageFiles(body.images);
    if (files.length === 0) {
        return c.json({ message: "At least one image is required" }, 400);
    }

    try {
        const images = await productServices.addProductImages(id, files);
        if (!images) return c.json({ message: "Product not found" }, 404);

        return c.json({ images }, 201);
    } catch (error) {
        if (error instanceof ImageValidationError) {
            return c.json({ message: error.message }, 400);
        }
        throw error;
    }
};

export const removeProductImage = async (c: Context) => {
    const id = getUuidParam(c, "id");
    const imageId = getUuidParam(c, "imageId");
    if (!id || !imageId) return c.json({ message: "Invalid ID" }, 400);

    const removed = await productServices.removeProductImage(id, imageId);
    if (!removed) return c.json({ message: "Image not found" }, 404);

    return c.body(null, 204);
};

export const setThumbnail = async (c: Context) => {
    const id = getUuidParam(c, "id");
    const imageId = getUuidParam(c, "imageId");
    if (!id || !imageId) return c.json({ message: "Invalid ID" }, 400);

    const result = await productServices.setThumbnail(id, imageId);
    if (result === null) return c.json({ message: "Product not found" }, 404);
    if (result === undefined) return c.json({ message: "Image not found" }, 404);

    return c.json(result, 200);
};