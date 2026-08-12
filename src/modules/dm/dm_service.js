import db from "../../config/db.js";

export const createOrGetConversationService = async (user1, user2) => {
  // Validate that both users exist
  const [userExists1, userExists2] = await Promise.all([
    db.user.findUnique({
      where: { id: user1 },
    }),
    db.user.findUnique({
      where: { id: user2 },
    }),
  ]);

  if (!userExists1) {
    throw new Error(`User with id ${user1} does not exist`);
  }
  if (!userExists2) {
    throw new Error(`User with id ${user2} does not exist`);
  }

  // sort IDs to make stable key
  const sortedIds = [user1, user2].sort();

  const uniqueKey = `${sortedIds[0]}_${sortedIds[1]}`;

  // find existing conversation
  let conversation = await db.conversation.findUnique({
    where: {
      uniqueKey,
    },

    include: {
      participants: true,
    },
  });

  // create if not exists
  if (!conversation) {
    conversation = await db.conversation.create({
      data: {
        uniqueKey,

        participants: {
          create: [{ userId: user1 }, { userId: user2 }],
        },
      },

      include: {
        participants: true,
      },
    });
  }

  return conversation;
};

export const sendDMService = async (senderId, conversationId, content) => {
  return db.directMessage.create({
    data: {
      senderId,
      conversationId,
      content,
    },

    include: {
      sender: true,
    },
  });
};

export const getDMsByConversationIdService = async (conversationId) => {
  return db.directMessage.findMany({
    where: {
      conversationId,
    },
    include: {
      sender: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  });
};
