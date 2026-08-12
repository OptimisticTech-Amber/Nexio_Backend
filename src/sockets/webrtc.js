import { io } from "../server.js";

export const initWebRTC = () => {
  io.on("connection", (socket) => {
    console.log("User connected for WebRTC:", socket.id);

    // Join channel (reuse your channelId)
    socket.on("join-room", (roomId) => {
      socket.join(roomId);
    });

    // OFFER
    socket.on("offer", ({ roomId, offer }) => {
      socket.to(roomId).emit("offer", offer);
    });

    // ANSWER
    socket.on("answer", ({ roomId, answer }) => {
      socket.to(roomId).emit("answer", answer);
    });

    // ICE Candidate
    socket.on("ice-candidate", ({ roomId, candidate }) => {
      socket.to(roomId).emit("ice-candidate", candidate);
    });

    socket.on("disconnect", () => {
      console.log("WebRTC user disconnected:", socket.id);
    });
  });
};