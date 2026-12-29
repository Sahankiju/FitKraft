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

const productRoutes = new Hono();

productRoutes.get("/products", getProducts);
productRoutes.post("/products", createProduct);
productRoutes.get("/products/:id", getProductById);
productRoutes.patch("/products/:id", updateProduct);
productRoutes.delete("/products/:id", deleteProduct);
productRoutes.post("/products/:id/images", addProductImages);
productRoutes.delete("/products/:id/images/:imageId", removeProductImage);
productRoutes.patch("/products/:id/images/:imageId/thumbnail", setThumbnail);

export default productRoutes;
