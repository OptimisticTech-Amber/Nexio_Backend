import {
  CreateWorkspaceController,
  getUserWorkspacesController,
  inviteMemberController,
  acceptInvite,
  workspaceMembers,
  getWorkspacesInfoController,
} from "./workspace_controller.js";
import { protect } from "../../middleware/auth_middleware.js";
import upload from "../../middleware/multer_middleware.js";
import express from "express";
const router = express.Router();

router.post("/create-workspace", protect, upload.single("logo"), CreateWorkspaceController);
router.get("/my-workspaces", protect, getUserWorkspacesController);
router.post("/invite-member", protect, inviteMemberController);
router.post("/accept-invite", protect, acceptInvite);
router.get("/:workspaceId", protect, workspaceMembers);
router.get("/info/:workspaceId", protect, getWorkspacesInfoController);

export default router;