import db from "../../config/db.js";
import { inviteMemberEmail } from "../../utils/mailer.js";
import {
  CreateWorkspace,
  getUserWorkspaces,
  inviteMember,
  getWorkspaceInfo,
} from "./workspace_services.js";

// export const CreateWorkspaceController = async(req,res)=>{
//     const userId = req.user.id;
//     const {name} = req.body;
//     try{
//         const workspace = await CreateWorkspace(userId,name);
//         res.status(201).json({message:"Workspace created successfully",workspace})
//     }catch(err){
//         console.error(err);
//         res.status(500).json({message:"Server error"})
//     }
// }
export const CreateWorkspaceController = async (req, res) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ message: "Unauthorized - req.user is undefined" });
  }
  if (!req.file || !req.file.path) {
    return res.status(400).json({ message: "Logo file is required" });
  }
  const logo = req.file.path; // Assuming you're using multer and the file is uploaded successfully
  const userId = req.user.id;
  const { name, description } = req.body;

  try {
    const workspace = await CreateWorkspace(userId, name, description, logo);
    res
      .status(201)
      .json({ message: "Workspace created successfully", workspace });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getUserWorkspacesController = async (req, res) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ message: "Unauthorized - req.user is undefined" });
  }
  const userId = req.user.id;
  try {
    const workspaces = await getUserWorkspaces(userId);
    res.status(200).json({ workspaces });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getWorkspacesInfoController = async (req, res) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ message: "Unauthorized - req.user is undefined" });
  }
  const userId = req.user.id;
  const { workspaceId } = req.params;
  try {
    const workspace = await getWorkspaceInfo(workspaceId);
    res.status(200).json({ workspace });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const inviteMemberController = async (req, res) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ message: "Unauthorized - req.user is undefined" });
  }
  try {
    const { workspaceId, email } = req.body;
    const token = crypto.randomUUID();
    if (!workspaceId || !req.user.id || !email) {
      return res
        .status(400)
        .json({ message: "workspaceId and userId are required" });
    }
    const invitation = await inviteMember(workspaceId, req.user.id, email, token);
    const inviteLink = `http://localhost:3000/invite/${token}`;

    await inviteMemberEmail(email, inviteLink);
    console.log(inviteLink);
    res
      .status(200)
      .json({ message: "Invite sent successfully", invitation });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const removeUser = async (workspaceId, userId) => {
  return db.workspaceMember.delete({
    where: {
      userId_workspaceId: { userId, workspaceId },
    },
  });
};


export const acceptInvite = async (req, res) => {
  const { token } = req.body;
  if (!req.user) {
    return res
      .status(401)
      .json({ message: "Unauthorized - req.user is undefined" });
  }

  const invite = await db.workspaceInvite.findUnique({
    where: { token },
  });

  if (!invite) {
    return res.status(404).json({
      message: "Invalid invite",
    });
  }

  if (invite.expiresAt < new Date()) {
    return res.status(400).json({
      message: "Invite expired",
    });
  }

  // add user to workspace
  await db.workspaceMember.create({
    data: {
      userId: req.user.id,
      workspaceId: invite.workspaceId,
      role: "MEMBER",
    },
  });

  // delete invite
  await db.workspaceInvite.delete({
    where: { id: invite.id },
  });

  res.json({
    message: "Joined workspace",
  });
};

export const workspaceMembers = async (req, res) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ message: "Unauthorized - req.user is undefined" });
  }

  const { workspaceId } = req.params;

  try {
    const members = await db.workspaceMember.findMany({
      where: { workspaceId },
      include: { user: true },
    });


    res.status(200).json({ members });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};