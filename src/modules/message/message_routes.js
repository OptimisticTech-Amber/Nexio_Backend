import {
  SendMessageController,
  getAll,
  UploadFileController,
} from "./message_controller.js";
import express from "express";
import upload from "../../middleware/multer_middleware.js";
const router = express.Router();
import { protect } from "../../middleware/auth_middleware.js";

router.post("/send-message", protect, SendMessageController);
router.get("/channel/:channelId", protect, getAll);
router.post("/upload-file", protect, upload.single("file"), UploadFileController);

export default router;
