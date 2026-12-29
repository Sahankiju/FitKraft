import { productRepository } from "../repositories/productRepository";
import type { CreateProduct, UpdateProduct } from "../zodSchema/productSchema";
import cloudinary from "../config/cloudinary";

export class ImageValidationError extends Error {}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

// Check every file before anything is uploaded or written
const validateImages = (files: File[]) => {
    for (const file of files) {
        if (!ALLOWED_TYPES.includes(file.type)) {
            throw new ImageValidationError("INVALID_IMAGE_TYPE");
        }
        if (file.size === 0 || file.size > MAX_SIZE) {
            throw new ImageValidationError("INVALID_IMAGE_SIZE");
        }
    }
};

const uploadImage = async (productId: string, file: File) => {
    const buffer = Buffer.from(await file.arrayBuffer());

    return new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: `fitkraft/products/${productId}`,
                resource_type: "image",
            },
            (error, uploaded) => {
                if (error) return reject(error);
                if (!uploaded) return reject(new Error("UPLOAD_FAILED"));

                resolve({
                    secure_url: uploaded.secure_url,
                    public_id: uploaded.public_id,
                });
            }
        );

        stream.end(buffer);
    });
};

// A failed Cloudinary delete only leaves an orphaned file, so log it and carry on
const destroyImages = async (publicIds: string[]) => {
    const results = await Promise.allSettled(
        publicIds.map((publicId) => cloudinary.uploader.destroy(publicId))
    );

    results.forEach((result, i) => {
        if (result.status === "rejected") {
            console.error(`Failed to delete Cloudinary image ${publicIds[i]}`, result.reason);
        }
    });
};

// Upload files and save their rows. If any step fails, remove the uploaded files.
const uploadAndSaveImages = async (productId: string, files: File[], startOrder: number) => {
    const uploaded: { image_url: string; public_id: string; display_order: number }[] = [];

    try {
        for (const [index, file] of files.entries()) {
            const result = await uploadImage(productId, file);
            uploaded.push({
                image_url: result.secure_url,
                public_id: result.public_id,
                display_order: startOrder + index,
            });
        }

        return await productRepository.createProductImages(productId, uploaded);
    } catch (error) {
        await destroyImages(uploaded.map((image) => image.public_id));
        throw error;
    }
};

export const productServices = {
    getProducts: async (options: { featured?: boolean; limit: number }) => {
        return productRepository.getProducts(options);
    },

    getProductById: async (productId: string) => {
        return productRepository.getProductById(productId);
    },

    createProduct: async (productData: CreateProduct, images: File[]) => {
        validateImages(images);

        // Create product first to get its ID
        const newProduct = await productRepository.createProduct(productData);
        if (!newProduct) {
            throw new Error("Failed to create product");
        }

        if (images.length === 0) {
            return { ...newProduct, images: [] };
        }

        try {
            const savedImages = await uploadAndSaveImages(newProduct.id, images, 0);
            const updated = await productRepository.updateProduct(newProduct.id, {
                thumbnail: savedImages[0]?.image_url,
            });

            return { ...(updated ?? newProduct), images: savedImages };
        } catch (error) {
            // Deleting the product also removes its image rows (cascade)
            const saved = await productRepository.getProductImages(newProduct.id);
            await productRepository.deleteProduct(newProduct.id);
            await destroyImages(saved.map((image) => image.public_id));
            throw error;
        }
    },

    updateProduct: async (productId: string, productData: UpdateProduct) => {
        return productRepository.updateProduct(productId, productData);
    },

    deleteProduct: async (productId: string) => {
        const existing = await productRepository.getProductById(productId);
        if (!existing) return false;

        try {
            await productRepository.deleteProduct(productId);
        } catch (error: any) {
            const code = error?.cause?.code ?? error?.code;
            if (code !== "23001" && code !== "23503") throw error;

            // Used in an order: hide it and keep its images
            await productRepository.updateProduct(productId, { is_active: false });
            return true;
        }

        await destroyImages(existing.images.map((image) => image.public_id));
        return true;
    },

    addProductImages: async (productId: string, files: File[]) => {
        const existing = await productRepository.getProductById(productId);
        if (!existing) return null;

        validateImages(files);

        const nextOrder =
            Math.max(-1, ...existing.images.map((image) => image.display_order)) + 1;
        const savedImages = await uploadAndSaveImages(productId, files, nextOrder);

        if (!existing.thumbnail && savedImages[0]) {
            await productRepository.updateProduct(productId, {
                thumbnail: savedImages[0].image_url,
            });
        }

        return savedImages;
    },

    removeProductImage: async (productId: string, imageId: string) => {
        const existing = await productRepository.getProductById(productId);
        if (!existing) return false;

        const removed = await productRepository.deleteProductImage(productId, imageId);
        if (!removed) return false;

        // If the thumbnail was removed, fall back to the next image (or none)
        if (existing.thumbnail === removed.image_url) {
            const [next] = await productRepository.getProductImages(productId);
            await productRepository.updateProduct(productId, {
                thumbnail: next?.image_url ?? null,
            });
        }

        await destroyImages([removed.public_id]);

        return true;
    },
    setThumbnail: async (productId: string, imageId: string) => {
        const existing = await productRepository.getProductById(productId);
        if (!existing) return null;

        const image = existing.images.find((img) => img.id === imageId);
        if (!image) return undefined; // signals "image not found" vs "product not found"

        return productRepository.updateProduct(productId, { thumbnail: image.image_url });
    },
};
