import db from "../config/db";

export const isAdmin = async (req, res, next) => {
  const userId = req.user.id;
  const { workspaceId } = req.body;

  const member = await db.workspaceMember.findUnique({
    where: {
      userId_workspaceId: { userId, workspaceId },
    },
  });

  if (!member || member.role !== "ADMIN") {
    return res.status(403).json({ message: "Access denied" });
  }

  next();
};