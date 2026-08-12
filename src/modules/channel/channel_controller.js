import {
  getChannelsInWorkspaceService,
  CreateChannelService,
  CreateChannelMember,
} from "./channel_service.js";
import db from "../../config/db.js";
export const CreateChannelController = async (req, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized - req.user is undefined" });
      return;
    }
    const userId = req.user.id;
    const { workspaceId, name, type } = req.body;
    if (!workspaceId || !name || !type) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }
    const channel = await CreateChannelService(workspaceId, name, userId, type);
    res.status(201).json({ message: "Channel created successfully", channel });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getChannelsInWorkspaceController = async (req, res) => {
  try {
    const workspaceId = req.params.workspaceId;
    if (!workspaceId) {
      res.status(400).json({ message: "Missing workspaceId parameter" });
      return;
    }
    const channels = await getChannelsInWorkspaceService(workspaceId);
    res.status(200).json({ channels });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getChannelDetailsWithID = async (req, res) => {
  try {
    const channelId = req.params.channelId;
    if (!channelId) {
      res.status(400).json({ message: "Missing channelId parameter" });
      return;
    }
    const channelDetails = await db.channel.findUnique({
      where: { id: channelId },
      include: {
        workspace: true,
        messages: true,
        members: {
          include: {
            user: true,
          },
        },
      },
    });
    if (!channelDetails) {
      res.status(404).json({ message: "Channel not found" });
      return;
    }
    res.status(200).json({ channelDetails });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const addChannelMemberController = async (req, res) => {
  try {
    const { channelId, userId } = req.body;
    if (!channelId || !userId) {
      res
        .status(400)
        .json({ message: "Missing channelId or userId in request body" });
      return;
    }
    const channelMember = await CreateChannelMember(channelId, userId);
    res
      .status(201)
      .json({ message: "Channel member added successfully", channelMember });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
