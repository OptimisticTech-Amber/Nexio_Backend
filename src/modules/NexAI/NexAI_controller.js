import { runNexioAgent } from "../../Nexio_AI/agent.js";

export async function aiChat(req, res) {
  try {
    const body = req.body || {};
    const { message, workspaceId, channelId } = body;

    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (!message) {
      return res.status(400).json({
        message: "Message is required",
      });
    }

    if (!workspaceId) {
      return res.status(400).json({
        message: "Workspace ID is required",
      });
    }

    const response = await runNexioAgent({
      message,
      userId,
      workspaceId,
      channelId,
    });

    return res.json({
      success: true,
      response,
    });
  } catch (error) {
    console.error("AI ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "AI request failed",
      error: error.message,
    });
  }
}