import { db } from "../db/db_connection";
import { product } from "../db/schema/product_schema";
import { product_images } from "../db/schema/product_images";
import type { CreateProduct } from "../zodSchema/productSchema";
import { and, asc, eq } from "drizzle-orm";

export const productRepository = {
    getProducts: async (options: { featured?: boolean; limit: number }) => {
        return db
            .select()
            .from(product)
            .where(
                and(
                    eq(product.is_active, true),
                    options.featured === undefined
                        ? undefined
                        : eq(product.featured, options.featured)
                )
            )
            .limit(options.limit);
    },

    getProductById: async (productId: string) => {
        const [result] = await db
            .select()
            .from(product)
            .where(eq(product.id, productId))
            .limit(1);

        if (!result) {
            return null;
        }

        const images = await productRepository.getProductImages(productId);

        return {
            ...result,
            images,
        };
    },

    getProductImages: async (productId: string) => {
        return db
            .select()
            .from(product_images)
            .where(eq(product_images.product_id, productId))
            .orderBy(asc(product_images.display_order));
    },

    createProduct: async (productData: CreateProduct) => {
        const [result] = await db
            .insert(product)
            .values(productData)
            .returning();

        return result;
    },

    createProductImages: async (
        productId: string,
        images: {
            image_url: string;
            public_id: string;
            display_order: number;
        }[]
    ) => {
        return db
            .insert(product_images)
            .values(
                images.map((image) => ({
                    product_id: productId,
                    image_url: image.image_url,
                    public_id: image.public_id,
                    display_order: image.display_order,
                }))
            )
            .returning();
    },

    updateProduct: async (
        productId: string,
        productData: Partial<typeof product.$inferInsert>
    ) => {
        const [result] = await db
            .update(product)
            .set({ ...productData, updatedAt: new Date() })
            .where(eq(product.id, productId))
            .returning();

        return result;
    },

    deleteProduct: async (productId: string) => {
        return db
            .delete(product)
            .where(eq(product.id, productId));
    },

    deleteProductImage: async (productId: string, imageId: string) => {
        const [result] = await db
            .delete(product_images)
            .where(
                and(
                    eq(product_images.id, imageId),
                    eq(product_images.product_id, productId),
                )
            )
            .returning();

        return result;
    },
};