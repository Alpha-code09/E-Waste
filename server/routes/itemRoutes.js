import express from "express";
import { addItem, getDashboard, getItems, sellItem, testItem } from "../controllers/itemController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getItems);
router.get("/dashboard", getDashboard);
router.post("/", addItem);
router.put("/:id/test", testItem);
router.put("/:id/sell", sellItem);

export default router;
