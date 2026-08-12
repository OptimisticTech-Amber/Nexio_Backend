import {
  CreateChannelController,
  getChannelsInWorkspaceController,
  getChannelDetailsWithID,
  addChannelMemberController,
} from "./channel_controller.js";
import express from "express";
const router = express.Router();
import { protect } from "../../middleware/auth_middleware.js";
router.post("/create-channel", protect, CreateChannelController);
router.get("/:workspaceId", protect, getChannelsInWorkspaceController);
router.get("/channel/:channelId", protect, getChannelDetailsWithID);
router.post("/add-member", protect, addChannelMemberController);

export default router;
