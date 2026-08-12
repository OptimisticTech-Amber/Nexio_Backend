import db from "../../config/db.js";

export const createTaskService = async (
  data,
  createdById
) => {
  return db.task.create({
    data: {
      title: data.title,
      description: data.description,

      priority: data.priority,

      workspaceId: data.workspaceId,
      channelId: data.channelId,

      assignedToId: data.assignedToId,

      dueDate: data.dueDate,

      createdById,

      userId: createdById,
    },

    include: {
      assignedTo: true,
      createdBy: true,
      channel: true,
    },
  });
};

export const getWorkspaceTasksService =
  async (workspaceId) => {
    return db.task.findMany({
      where: {
        workspaceId,
      },

      include: {
        assignedTo: true,
        createdBy: true,
        channel: true,
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  };

export const getChannelTasksService =
  async (channelId) => {
    return db.task.findMany({
      where: {
        channelId,
      },

      include: {
        assignedTo: true,
        createdBy: true,
        attachments: true,
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  };

export const getTaskByIdService =
  async (taskId) => {
    return db.task.findUnique({
      where: {
        id: taskId,
      },

      include: {
        assignedTo: true,
        createdBy: true,
        attachments: true,
      },
    });
  };

export const getMyTasksService =
  async (userId) => {
    return db.task.findMany({
      where: {
        // assignedToId: userId,
        createdById: userId,
      },

      include: {
        channel: true,
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  };

export const updateTaskStatusService =
  async (taskId, status) => {
    return db.task.update({
      where: {
        id: taskId,
      },

      data: {
        status,
      },
    });
  };

export const updateTaskService =
  async (taskId, data) => {
    return db.task.update({
      where: {
        id: taskId,
      },

      data,
    });
  };

export const deleteTaskService =
  async (taskId) => {
    return db.task.delete({
      where: {
        id: taskId,
      },
    });
  };