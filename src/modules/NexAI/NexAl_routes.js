import express from "express";
import { aiChat } from "./NexAI_controller.js";
import { protect } from "../../middleware/auth_middleware.js";

const router = express.Router();

router.post("/chat",protect, aiChat);

export default router;