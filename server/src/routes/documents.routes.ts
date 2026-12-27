import { Router } from "express";
import { addDocumentUrlController } from "../controllers/document.controller.js";
import {
  requireAdmin,
  requireStaffAuth,
} from "../middlewares/auth.middleware.js";
import { validateBody } from "../middlewares/validate-request.middleware.js";
import { addDocumentUrlSchema } from "../schemas/document.schema.js";

export const documentsRoutes = Router();

documentsRoutes.post(
  "/",
  requireStaffAuth,
  requireAdmin,
  validateBody(addDocumentUrlSchema),
  addDocumentUrlController,
);
