import db from "../../config/db.js";

// Create a message in a channel
export const CreateMessageService = async (userId, data) => {
  const { content, type = "TEXT", fileUrl, channelId } = data;

  const messageResult = await db.message.create({
    data: {
      content,
      type,
      fileUrl,
      channelId,
      senderId: userId,
    },
  });

  return messageResult;
};

// Get messages in a channel(pagination with cursor)

export const getMessages = async (channelId, cursor) => {
  const messages = await db.message.findMany({
    where: { channelId },
    take: 20,
    ...(cursor && {
      skip: 1,
      cursor: { id: cursor },
    }),
    orderBy: { createdAt: "desc" }, // Order by newest first
  });
  return messages;
};

