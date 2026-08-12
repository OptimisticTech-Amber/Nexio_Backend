import db from "../../config/db.js";

export const CreateChannelService = async (workspaceId, name, userId, type) => {
  try {
    if (!workspaceId || !name || !userId || !type) {
      throw new Error("Missing required fields");
    }
   console.log("Creating channel with:",   userId );
    // Validate that user exists
    const userExists = await db.user.findUnique({
      where: { id: userId },
    });
    if (!userExists) {
      throw new Error(`User with id ${userId} does not exist${userId}`);
    }

    // Normalize type to uppercase to match Prisma enum
    const normalizedType = type.toUpperCase();
    const channelResult = await db.channel.create({
      data: {
        name,
        workspaceId,
        createdBy: userId,
        type: normalizedType,
        members: {
          create: {
            userId,
          },
        },
      },
    });
    return channelResult;
  } catch (err) {
    throw err;
  }
};

// get channels in a workspace

export const getChannelsInWorkspaceService = async (workspaceId) => {
  try {
    if (!workspaceId) {
      throw new Error("workspaceId is required");
    }
    const channels = await db.channel.findMany({
      where: { workspaceId },
      include: {
        members: {
          include: { user: true },
        },
      },
    });
    return channels;
  } catch (err) {
    throw err;
  }
};

export const CreateChannelMember = async (channelId, userId) => {
  try {
    if (!channelId || !userId) {
      throw new Error("channelId and userId are required");
    }

    // Validate that user exists
    const userExists = await db.user.findUnique({
      where: { id: userId },
    });
    if (!userExists) {
      throw new Error(`User with id ${userId} does not exist`);
    }

    // Validate that channel exists
    const channelExists = await db.channel.findUnique({
      where: { id: channelId },
    });
    if (!channelExists) {
      throw new Error(`Channel with id ${channelId} does not exist`);
    }

    const channelMember = await db.channelMember.create({
      data: {
        channelId,
        userId,
      },
    });
    return channelMember;
  } catch (err) {
    console.error(err);
    throw err;
  }
};
