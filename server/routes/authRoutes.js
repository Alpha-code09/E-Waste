import express from "express";
import { getCurrentUser, getSetupStatus, login, register } from "../controllers/authController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/setup-status", getSetupStatus);
router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getCurrentUser);

export default router;
