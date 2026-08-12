import express from "express";
import {
  createConversation,
  sendDM,
  getDMsByConversationId,
} from "../dm/dm_controller.js";
import { protect } from "../../middleware/auth_middleware.js";

const router = express.Router();

router.post("/conversation", protect, createConversation);

router.post("/send", protect, sendDM);

router.get("/:conversationId", protect, getDMsByConversationId);

export default router;
