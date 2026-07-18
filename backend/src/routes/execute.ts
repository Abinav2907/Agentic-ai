import { Router } from "express";
import { executeTask } from "../controllers/executeController.js";

const router = Router();

// POST /api/execute
router.post("/", executeTask);

export default router;
