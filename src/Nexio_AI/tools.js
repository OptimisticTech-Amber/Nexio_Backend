import db from "../config/db.js";

const prisma = db;

/**
 * Get workspace information
 */
export async function getWorkspace({ workspaceId, userId }) {
  const member = await prisma.workspaceMember.findFirst({
    where: {
      workspaceId,
      userId,
    },
  });

  if (!member) {
    throw new Error("You don't have access to this workspace.");
  }

  const workspace = await prisma.workspace.findUnique({
    where: {
      id: workspaceId,
    },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
      channels: {
        select: {
          id: true,
          name: true,
          type: true,
        },
      },
    },
  });

  return workspace;
}

/**
 * Get tasks from workspace
 */
export async function getTasks({ workspaceId, userId }) {
  const member = await prisma.workspaceMember.findFirst({
    where: {
      workspaceId,
      userId,
    },
  });

  if (!member) {
    throw new Error("You don't have access to this workspace.");
  }

  const tasks = await prisma.task.findMany({
    where: {
      workspaceId,
    },
    include: {
      assignedTo: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      createdBy: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 30,
  });

  return tasks;
}

/**
 * Search messages inside the workspace
 */
export async function searchMessages({
  workspaceId,
  userId,
  query,
}) {
  const member = await prisma.workspaceMember.findFirst({
    where: {
      workspaceId,
      userId,
    },
  });

  if (!member) {
    throw new Error("You don't have access to this workspace.");
  }

  const messages = await prisma.message.findMany({
    where: {
      channel: {
        workspaceId,

        // Only channels the user belongs to
        members: {
          some: {
            userId,
          },
        },
      },

      content: {
        contains: query,
        mode: "insensitive",
      },
    },
    include: {
      channel: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 20,
  });

  return messages;
}

/**
 * Create a task
 */
export async function createTask({
  workspaceId,
  userId,
  title,
  description,
  priority = "MEDIUM",
}) {
  const member = await prisma.workspaceMember.findFirst({
    where: {
      workspaceId,
      userId,
    },
  });

  if (!member) {
    throw new Error("You don't have access to this workspace.");
  }

  const task = await prisma.task.create({
    data: {
      title,
      description: description || null,
      priority,
      status: "TODO",
      type: "WORK",
      workspaceId,
      createdById: userId,
    },
  });

  return task;
}

export async function getChannelMessages({
  workspaceId,
  userId,
  channelId,
}) {
  // Verify workspace membership
  const member = await prisma.workspaceMember.findFirst({
    where: {
      workspaceId,
      userId,
    },
  });

  if (!member) {
    throw new Error("You don't have access to this workspace.");
  }

  // Verify channel belongs to workspace
  const channel = await prisma.channel.findFirst({
    where: {
      id: channelId,
      workspaceId,
    },
  });

  if (!channel) {
    throw new Error("Channel not found.");
  }

  const messages = await prisma.message.findMany({
    where: {
      channelId,
    },
    select: {
      id: true,
      content: true,
      type: true,
      createdAt: true,
      senderId: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 50,
  });

  return {
    channel: {
      id: channel.id,
      name: channel.name,
    },
    messages: messages.reverse(),
  };
}