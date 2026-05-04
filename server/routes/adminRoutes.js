import express from "express";
import { createFranchise, getFranchises, getSummary, getUsers } from "../controllers/adminController.js";
import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));
router.get("/summary", getSummary);
router.get("/franchises", getFranchises);
router.get("/users", getUsers);
router.post("/franchises", createFranchise);

export default router;
