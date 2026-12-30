import { Hono } from "hono";
import {
    addProductImages,
    createProduct,
    deleteProduct,
    getProductById,
    getProducts,
    removeProductImage,
    updateProduct,
    setThumbnail
} from "../controllers/productController";
import { adminOnly } from "../middlewares/admin";

const productRoutes = new Hono();

productRoutes.get("/products", getProducts);
productRoutes.post("/products", adminOnly, createProduct);
productRoutes.get("/products/:id", getProductById);
productRoutes.patch("/products/:id", adminOnly, updateProduct);
productRoutes.delete("/products/:id", adminOnly, deleteProduct);
productRoutes.post("/products/:id/images", adminOnly, addProductImages);
productRoutes.delete("/products/:id/images/:imageId", adminOnly, removeProductImage);
productRoutes.patch("/products/:id/images/:imageId/thumbnail", adminOnly, setThumbnail);

export default productRoutes;