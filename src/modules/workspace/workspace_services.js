import db from "../../config/db.js";
import { inviteMemberEmail } from "../../utils/mailer.js";

// Workspace is like office area where you have multiple projects, tasks, and members. It's a way to organize work and collaborate with others in a shared environment. Each workspace can have its own set of projects, tasks, and members, allowing teams to manage their work effectively.
export const CreateWorkspace = async (userId, name, description, logo) => {
  const workspaceResult = await db.workspace.create({
    data: {
      name,
      description,
      logo,
      ownerId: userId,
      members: {
        create: {
          userId,
          role: "admin",
        },
      },
    },
  });
};

// GET USER WORKSPACES
export const getUserWorkspaces = async (userId) => {
  return db.workspaceMember.findMany({
    where: { userId },
    include: {
      workspace: true,
    },
  });
};

// INVITE MEMBER (simple version)
export const inviteMember = async (workspaceId, userId, email,token) => {
  
  const invite = await db.workspaceInvite.create({
    data: {
      email: email,
      workspaceId: workspaceId,
      invitedBy: userId,
      token:token,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    },
  });

  
};


export const getWorkspaceInfo = async(workspaceId) => {
  const workspace = await db.workspace.findUnique({
    where: { id: workspaceId },
    include: { members: true, channels: true ,tasks:true,fileUploads:true},
  });
  return workspace;
}