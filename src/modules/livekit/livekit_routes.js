import express from "express";
import {
  getLiveKitToken,
} from "../livekit/livekit_controller.js";

const router = express.Router();

router.post(
  "/token",
  getLiveKitToken
);

export default router;