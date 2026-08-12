import * as service from "./task_services.js";
import { io } from "../../server.js";

export const createTask = async (
  req,
  res
) => {
  try {
    const task =
      await service.createTaskService(
        req.body,
        req.user.id
      );

    io.to(task.channelId).emit(
      "task-created",
      task
    );

    return res.status(201).json(task);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

export const getWorkspaceTasks =
  async (req, res) => {
    try {
      const tasks =
        await service.getWorkspaceTasksService(
          req.params.workspaceId
        );

      return res.json(tasks);
    } catch (error) {
      return res.status(500).json({
        message: error.message,
      });
    }
  };

export const getChannelTasks =
  async (req, res) => {
    try {
      const tasks =
        await service.getChannelTasksService(
          req.params.channelId
        );

      return res.json(tasks);
    } catch (error) {
      return res.status(500).json({
        message: error.message,
      });
    }
  };

export const getTaskById =
  async (req, res) => {
    try {
      const task =
        await service.getTaskByIdService(
          req.params.taskId
        );

      return res.json(task);
    } catch (error) {
      return res.status(500).json({
        message: error.message,
      });
    }
  };

export const getMyTasks =
  async (req, res) => {
    try {
      const tasks =
        await service.getMyTasksService(
          req.user.id
        );

      return res.json(tasks);
    } catch (error) {
      return res.status(500).json({
        message: error.message,
      });
    }
  };

export const updateTaskStatus =
  async (req, res) => {
    try {
      const task =
        await service.updateTaskStatusService(
          req.params.taskId,
          req.body.status
        );

      io.to(task.channelId).emit(
        "task-updated",
        task
      );

      return res.json(task);
    } catch (error) {
      return res.status(500).json({
        message: error.message,
      });
    }
  };

export const updateTask =
  async (req, res) => {
    try {
      const task =
        await service.updateTaskService(
          req.params.taskId,
          req.body
        );

      io.to(task.channelId).emit(
        "task-updated",
        task
      );

      return res.json(task);
    } catch (error) {
      return res.status(500).json({
        message: error.message,
      });
    }
  };

export const deleteTask =
  async (req, res) => {
    try {
      const task =
        await service.deleteTaskService(
          req.params.taskId
        );

      io.to(task.channelId).emit(
        "task-deleted",
        task.id
      );

      return res.json({
        success: true,
      });
    } catch (error) {
      return res.status(500).json({
        message: error.message,
      });
    }
  };