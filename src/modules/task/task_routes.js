import express from "express";
import * as controller from "./task_controller.js";
import { protect } from "../../middleware/auth_middleware.js";

const router = express.Router();

router.post(
  "/create-task",
  protect,
  controller.createTask
);

router.get(
  "/workspace/:workspaceId",
  protect,
  controller.getWorkspaceTasks
);

router.get(
  "/channel/:channelId",
  protect,
  controller.getChannelTasks
);

router.get(
  "/me",
  protect,
  controller.getMyTasks
);

router.get(
  "/:taskId",
  protect,
  controller.getTaskById
);

router.patch(
  "/:taskId/status",
  protect,
  controller.updateTaskStatus
);

router.patch(
  "/:taskId",
  protect,
  controller.updateTask
);

router.delete(
  "/:taskId",
  protect,
  controller.deleteTask
);

export default router;