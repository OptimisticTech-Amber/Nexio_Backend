import "dotenv/config.js";
import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import cookieParser from "cookie-parser";
import authRoutes from "./modules/auth/auth_routes.js";
import workspaceRoutes from "./modules/workspace/workspace_routes.js";
import messageRoutes from "./modules/message/message_routes.js";
import { initSocket } from "./sockets/index.js";
import channelRoutes from "./modules/channel/channel_routes.js";
import dmRoutes from "./modules/dm/dm_routes.js";
import taskRoutes from "./modules/task/task_routes.js";
import activityRoute from "./modules/tracker/tracker_routes.js";
import UploadsRoutes from "./modules/uploadFiles/Uploads_routes.js";
import liveKitRoutes from "./modules/livekit/livekit_routes.js";
import aiRoutes from "./modules/NexAI/NexAl_routes.js";
const app = express();
const server = http.createServer(app);
export const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    credentials: true,
  },
});
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World!");
});
app.use("/api/ai", aiRoutes);
app.use("/auth", authRoutes);
app.use("/workspaces", workspaceRoutes);
app.use("/channels", channelRoutes);
app.use("/messages", messageRoutes);
app.use("/dm", dmRoutes);
app.use("/tasks", taskRoutes);
app.use(
  "/api/activity",
  activityRoute
);
app.use("/fileUpload",UploadsRoutes);
app.use(
  "/livekit",
  liveKitRoutes
);
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
initSocket();
