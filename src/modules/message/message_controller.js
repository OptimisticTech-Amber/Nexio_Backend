import { CreateMessageService, getMessages } from "./message_service.js";
import { io } from "../../server.js";
export const SendMessageController = async (req, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized - req.user is undefined" });
      return;
    }
    const userId = req.user.id;
    const createMessage = await CreateMessageService(userId, req.body);

    // Emit the new message to all clients in the channel
    io.to(createMessage.channelId).emit("receive-message", createMessage);
    res
      .status(201)
      .json({ message: "Message sent successfully", createMessage });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get messages in a channel with pagination
export const getAll = async (req, res) => {
  try {
    const { channelId } = req.params;
    const { cursor } = req.query;

    const messages = await getMessages(channelId, cursor);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// file upload in message controller

export const UploadFileController = async (req, res) => {
  try {
    const file = req.file; // multer adds the file to req.file
    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const { channelId } = req.body;

    if (!channelId) {
      return res.status(400).json({ message: "channelId is required" });
    }

    if (!req.user) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const userId = req.user.id;
    const messageFileUpload = await CreateMessageService(userId, {
      content: file.originalname,
      type: "FILE",
      fileUrl: file.path,
      channelId: channelId,
    });
    // Emit the new message to all clients in the channel
    io.to(channelId).emit("receive-message", messageFileUpload);
    res.status(201).json({
      message: "File uploaded and message sent successfully",
      messageFileUpload,
    });
  } catch (error) {
    console.error("UploadFileController Error:", error);
    res
      .status(500)
      .json({
        message: "Server error",
        error: error.message,
        stack: error.stack,
      });
  }
};
