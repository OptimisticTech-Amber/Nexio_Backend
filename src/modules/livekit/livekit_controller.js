import { createLiveKitToken } from "../livekit/livekit_services.js";

export const getLiveKitToken = async (req, res) => {
  try {

    const {
      roomName,
      userId,
      name,
    } = req.body;

    if (!roomName || !userId) {
      return res.status(400).json({
        error: "roomName and userId are required",
      });
    }

    const token = await createLiveKitToken({
      roomName,
      identity: userId,
      name: name || userId,
    });

    return res.status(200).json({
      token,
      serverUrl: process.env.LIVEKIT_URL,
    });

  } catch (error) {

    console.error(
      "LiveKit token error:",
      error
    );

    return res.status(500).json({
      error: "Failed to create LiveKit token",
    });
  }
};