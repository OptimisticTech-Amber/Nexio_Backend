import {
  sendDMService,
  createOrGetConversationService,
  getDMsByConversationIdService,
} from "../dm/dm_service.js";
import { io } from "../../server.js";

export const createConversation = async (req, res) => {
  try {
    const conversation = await createOrGetConversationService(
      req.user.id,
      req.body.userId,
    );

    res.json(conversation);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

export const sendDM = async (req, res) => {
  try {
    if (!req.body.conversationId || !req.body.content || !req.user.id) {
      res.status(400).json({ message: "Missing conversationId or content" });
      return;
    }
    const message = await sendDMService(
      req.user.id,
      req.body.conversationId,
      req.body.content,
    );

    io.to(req.body.conversationId).emit("receive-dm", message);

    res.json(message);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

export const getDMsByConversationId = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!conversationId) {
      res.status(400).json({ message: "Missing conversationId" });
      return;
    }

    const messages = await getDMsByConversationIdService(conversationId);

    res.json(messages);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
