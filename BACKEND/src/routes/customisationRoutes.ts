import { Hono } from "hono";
import { adminOnly } from "../middlewares/admin";

import {
  createCustomisationGroupController,
  getCustomisationGroupController,
  getReusableCustomisationGroupsController,
  getAllCustomisationGroupsController,
  attachCustomisationGroupController,
  detachCustomisationGroupController,
  createCustomisationOptionController,
  updateCustomisationOptionController,
  deleteCustomisationOptionController,
  updateCustomisationGroupController,
  getProductCustomisationsController,
  deleteCustomisationGroupController,
  updateProductCustomisationController,
  getProductsUsingCustomisationGroupController,
  getCustomisationOptionsController,
} from "../controllers/customisationController";

const customisationRoutes = new Hono();

/* GROUPS */
customisationRoutes.get("/customisation-groups", getAllCustomisationGroupsController);
customisationRoutes.get("/customisation-groups/reusable", getReusableCustomisationGroupsController);
customisationRoutes.post("/customisation-groups", adminOnly, createCustomisationGroupController);
customisationRoutes.get("/customisation-groups/:groupId", getCustomisationGroupController);
customisationRoutes.patch("/customisation-groups/:groupId", adminOnly, updateCustomisationGroupController);
customisationRoutes.delete("/customisation-groups/:groupId", adminOnly, deleteCustomisationGroupController);
customisationRoutes.get("/customisation-groups/:groupId/products", getProductsUsingCustomisationGroupController);

/* OPTIONS */
customisationRoutes.get("/customisation-groups/:groupId/options", getCustomisationOptionsController);
customisationRoutes.post("/customisation-groups/:groupId/options", adminOnly, createCustomisationOptionController);
customisationRoutes.patch("/customisation-options/:optionId", adminOnly, updateCustomisationOptionController);
customisationRoutes.delete("/customisation-options/:optionId", adminOnly, deleteCustomisationOptionController);

/* PRODUCT CUSTOMISATIONS */
customisationRoutes.get("/products/:productId/customisations", getProductCustomisationsController);
customisationRoutes.post("/products/:productId/customisations", adminOnly, attachCustomisationGroupController);
customisationRoutes.patch("/products/:productId/customisations/:groupId", adminOnly, updateProductCustomisationController);
customisationRoutes.delete("/products/:productId/customisations/:groupId", adminOnly, detachCustomisationGroupController);

export default customisationRoutes;