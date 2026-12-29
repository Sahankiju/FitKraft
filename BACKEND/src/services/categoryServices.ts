import { categoryRepository } from "../repositories/categoryRepository";
import type { CreateCategory, UpdateCategory } from "../zodSchema/categorySchema";
import cloudinary from "../config/cloudinary";
import { ImageValidationError } from "./productServices";

export class CategoryExistsError extends Error {}
export class CategoryInUseError extends Error {}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

const uploadCategoryImage = async (file: File) => {
  if (!ALLOWED_TYPES.includes(file.type)) throw new ImageValidationError("INVALID_IMAGE_TYPE");
  if (file.size === 0 || file.size > MAX_SIZE) throw new ImageValidationError("INVALID_IMAGE_SIZE");

  const buffer = Buffer.from(await file.arrayBuffer());

  return new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "fitkraft/categories", resource_type: "image" },
      (error, uploaded) => {
        if (error || !uploaded) return reject(error ?? new Error("UPLOAD_FAILED"));
        resolve({ secure_url: uploaded.secure_url, public_id: uploaded.public_id });
      }
    );
    stream.end(buffer);
  });
};

const destroyImage = async (publicId: string) => {
  await cloudinary.uploader.destroy(publicId).catch(console.error);
};

export const categoryServices = {
  getAllCategories: async () => categoryRepository.getAllCategories(),

  createCategory: async (data: CreateCategory, image: File) => {
    if (await categoryRepository.getCategoryById(data.id)) {
      throw new CategoryExistsError("A category with this ID already exists");
    }

    const uploaded = await uploadCategoryImage(image);
    try {
      return await categoryRepository.createCategory({
        ...data,
        image_url: uploaded.secure_url,
        public_id: uploaded.public_id,
      });
    } catch (error) {
      await destroyImage(uploaded.public_id);
      throw error;
    }
  },

  updateCategory: async (id: string, data: UpdateCategory, image?: File) => {
    const existing = await categoryRepository.getCategoryById(id);
    if (!existing) return null;

    const uploaded = image ? await uploadCategoryImage(image) : null;

    try {
      const updated = await categoryRepository.updateCategory(id, {
        ...data,
        ...(uploaded && { image_url: uploaded.secure_url, public_id: uploaded.public_id }),
      });
      // Remove the old picture only after the new one is saved
      if (uploaded && existing.public_id) await destroyImage(existing.public_id);
      return updated;
    } catch (error) {
      if (uploaded) await destroyImage(uploaded.public_id);
      throw error;
    }
  },

  deleteCategory: async (id: string) => {
    const existing = await categoryRepository.getCategoryById(id);
    if (!existing) return false;

    if (await categoryRepository.hasProducts(id)) {
      throw new CategoryInUseError("This category still has products. Move or delete them first.");
    }

    await categoryRepository.deleteCategory(id);
    if (existing.public_id) await destroyImage(existing.public_id);
    return true;
  },
};