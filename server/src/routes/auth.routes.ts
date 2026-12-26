import { Router } from "express";
import {
  loginController,
  logoutController,
  meController,
  signupController,
} from "../controllers/auth.controller.js";
import { requireStaffAuth } from "../middlewares/auth.middleware.js";
import { validateBody } from "../middlewares/validate-request.middleware.js";
import { loginSchema, signupSchema } from "../schemas/auth.schema.js";

export const authRoutes = Router();

authRoutes.post("/signup", validateBody(signupSchema), signupController);
authRoutes.post("/login", validateBody(loginSchema), loginController);
authRoutes.post("/logout", logoutController);
authRoutes.get("/me", requireStaffAuth, meController);
