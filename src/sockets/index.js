import { io } from "../server.js";

const onlineUsers = new Map();

export const initSocket = () => {
  io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;
    console.log("Connected:", userId);

    // =========================
    // 🟢 USER ONLINE
    // =========================

    // Create new set if user not exists
    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }

    // Add current socket id
    onlineUsers.get(userId).add(socket.id);

    // Broadcast online status
    io.emit("user-online", {
      userId,
      online: true,
    });

    console.log("Online Users:", [...onlineUsers.keys()]);

    // 📨 SEND DM MESSAGE
    socket.on("send-dm", (data) => {
      console.log("DM received from client:", data);
      console.log("Broadcasting to room:", data.conversationId);

      // Broadcast to everyone in the conversation (including sender if they're in the room)
      io.to(data.conversationId).emit("receive-dm", {
        ...data,
        userId,
      });
    });

    socket.on("get-online-users", () => {
      const userList = [...onlineUsers.keys()];
      socket.emit("online-users-list", userList);
      console.log("Sent online users to client:", userList);
    });

    // 📨 SEND MESSAGE (corrected emit)
    socket.on("send-message", (data) => {
      console.log("Message received from client:", data);
      socket.to(data.channelId).emit("receive-message", { ...data, userId });
    });

    // 💬 JOIN CONVERSATION
    socket.on("join-conversation", (conversationId) => {
      socket.join(conversationId);
      console.log(`User ${userId} joined conversation ${conversationId}`);
    });

    // 📌 JOIN CHANNEL
    socket.on("join-channel", (channelId) => {
      socket.join(channelId);
      console.log(`User ${userId} joined channel ${channelId}`);
    });

    socket.on("typing-dm", ({ conversationId }) => {
      socket.to(conversationId).emit("typing", { userId });
      console.log(`User ${userId} is typing in conversation ${conversationId}`);
    });

    socket.on("stop-typing-dm", ({ conversationId }) => {
      socket.to(conversationId).emit("stop-typing", { userId });
      console.log(
        `User ${userId} stopped typing in conversation ${conversationId}`,
      );
    });
    // ✍️ TYPING
    socket.on("typing", ({ channelId }) => {
      socket.to(channelId).emit("typing", { userId });
    });

    socket.on("stop-typing", ({ channelId }) => {
      socket.to(channelId).emit("stop-typing", { userId });
    });

    // =====================================================
    // 📞 VIDEO CALL SIGNALING
    // =====================================================

    // ==========================================
    // START CALL
    // ==========================================

    socket.on("call:start", (data) => {
      const { targetUserId, callId, callerName, callerAvatar, callerPeerId } =
        data;

      console.log("📞 Call started:", {
        callerId: userId,
        targetUserId,
        callerPeerId,
      });

      const targetSockets = onlineUsers.get(targetUserId);

      if (!targetSockets) {
        socket.emit("call:error", {
          callId,
          message: "User is offline",
        });

        return;
      }

      for (const socketId of targetSockets) {
        io.to(socketId).emit("call:incoming", {
          callId,

          callerId: userId,

          callerName,
          callerAvatar,

          // Receiver needs this
          // to know which PeerJS peer
          // is calling them.
          callerPeerId,
        });
      }
    });

    // ==========================================
    // ACCEPT CALL
    // ==========================================

    socket.on("call:accept", (data) => {
      const { callerId, callId, receiverPeerId } = data;

      console.log("📞 Call accepted:", {
        callerId,
        receiverPeerId,
      });

      const callerSockets = onlineUsers.get(callerId);

      if (!callerSockets) {
        socket.emit("call:error", {
          callId,
          message: "Caller is no longer online",
        });

        return;
      }

      for (const socketId of callerSockets) {
        io.to(socketId).emit("call:accepted", {
          callId,

          receiverId: userId,

          // Caller needs this to call
          // the receiver through PeerJS.
          receiverPeerId,
        });
      }
    });

    // ==========================================
    // REJECT CALL
    // ==========================================

    socket.on("call:reject", (data) => {
      const { callerId, callId } = data;

      const callerSockets = onlineUsers.get(callerId);

      if (!callerSockets) {
        return;
      }

      for (const socketId of callerSockets) {
        io.to(socketId).emit("call:rejected", {
          callId,
          receiverId: userId,
        });
      }
    });

    // ==========================================
    // END CALL
    // ==========================================

    socket.on("call:end", (data) => {
      const { targetUserId, callId } = data;

      const targetSockets = onlineUsers.get(targetUserId);

      if (!targetSockets) {
        return;
      }

      for (const socketId of targetSockets) {
        io.to(socketId).emit("call:ended", {
          callId,
          userId,
        });
      }
    });

    // Caller starts a call
    //     socket.on(
    //       "call:start",
    //       ({ targetUserId, callId, callerName, callerAvatar }) => {
    //         const targetSockets = onlineUsers.get(targetUserId);

    //         if (!targetSockets || targetSockets.size === 0) {
    //           socket.emit("call:error", {
    //             callId,
    //             message: "User is offline",
    //           });

    //           return;
    //         }

    //         for (const socketId of targetSockets) {
    //           io.to(socketId).emit("call:incoming", {
    //             callId,
    //             callerId: userId,
    //             callerName,
    //             callerAvatar,
    //           });
    //         }

    //         console.log(`📞 ${userId} is calling ${targetUserId}`);
    //       },
    //     );

    //     // Receiver accepts
    //     socket.on(
    //   "call:accept",
    //   ({ callerId, callId }) => {
    //     console.log(
    //       "📞 Call accepted:",
    //       {
    //         callerId,
    //         callId,
    //         receiverId: userId,
    //       },
    //     );

    //     const callerSockets =
    //       onlineUsers.get(callerId);

    //     if (!callerSockets) {
    //       console.log(
    //         "❌ Caller is offline",
    //       );

    //       return;
    //     }

    //     callerSockets.forEach(
    //       (socketId) => {
    //         io.to(socketId).emit(
    //           "call:accepted",
    //           {
    //             callId,
    //             receiverId: userId,
    //           },
    //         );
    //       },
    //     );
    //   },
    // );
    //     // socket.on("call:accept", ({ callerId, callId }) => {
    //     //   const callerSockets = onlineUsers.get(callerId);

    //     //   if (!callerSockets) {
    //     //     socket.emit("call:error", {
    //     //       callId,
    //     //       message: "Caller is no longer online",
    //     //     });

    //     //     return;
    //     //   }

    //     //   for (const socketId of callerSockets) {
    //     //     io.to(socketId).emit("call:accepted", {
    //     //       callId,
    //     //       receiverId: userId,
    //     //     });
    //     //   }

    //     //   console.log(`📞 ${userId} accepted call ${callId}`);
    //     // });

    //     // Receiver rejects
    //     socket.on("call:reject", ({ callerId, callId }) => {
    //       const callerSockets = onlineUsers.get(callerId);

    //       if (!callerSockets) {
    //         return;
    //       }

    //       for (const socketId of callerSockets) {
    //         io.to(socketId).emit("call:rejected", {
    //           callId,
    //           receiverId: userId,
    //         });
    //       }

    //       console.log(`📞 ${userId} rejected call ${callId}`);
    //     });

    //     // Either user ends the call
    //     socket.on("call:end", ({ targetUserId, callId }) => {
    //       const targetSockets = onlineUsers.get(targetUserId);

    //       if (!targetSockets) {
    //         return;
    //       }

    //       for (const socketId of targetSockets) {
    //         io.to(socketId).emit("call:ended", {
    //           callId,
    //           userId,
    //         });
    //       }

    //       console.log(`📞 ${userId} ended call ${callId}`);
    //     });

    // =====================================================
    // 🎥 WEBRTC SIGNALING
    // =====================================================

    // ========================================
    // WEBRTC OFFER
    // ========================================

    socket.on("webrtc:offer", ({ targetUserId, offer }) => {
      console.log("📤 WebRTC offer:", {
        from: userId,
        to: targetUserId,
      });

      const targetSockets = onlineUsers.get(targetUserId);

      if (!targetSockets) {
        console.log("❌ Target user is offline");

        return;
      }

      targetSockets.forEach((socketId) => {
        io.to(socketId).emit("webrtc:offer", {
          callerId: userId,
          offer,
        });
      });
    });

    // ========================================
    // WEBRTC ANSWER
    // ========================================

    socket.on("webrtc:answer", ({ targetUserId, answer }) => {
      console.log("📥 WebRTC answer:", {
        from: userId,
        to: targetUserId,
      });

      const targetSockets = onlineUsers.get(targetUserId);

      if (!targetSockets) {
        return;
      }

      targetSockets.forEach((socketId) => {
        io.to(socketId).emit("webrtc:answer", {
          receiverId: userId,
          answer,
        });
      });
    });

    // ========================================
    // WEBRTC ICE CANDIDATE
    // ========================================

    socket.on("webrtc:ice-candidate", ({ targetUserId, candidate }) => {
      console.log("🧊 ICE candidate:", {
        from: userId,
        to: targetUserId,
      });

      const targetSockets = onlineUsers.get(targetUserId);

      if (!targetSockets) {
        return;
      }

      targetSockets.forEach((socketId) => {
        io.to(socketId).emit("webrtc:ice-candidate", {
          senderId: userId,
          candidate,
        });
      });
    });

    // ========================================
    // 🎥 GROUP CALL
    // ========================================

    socket.on("group-call:start", (data) => {
      const { channelId, roomName, callerName, callerAvatar } = data;

      console.log("🎥 Group call started:", data);

      // Notify everyone else inside the channel
      socket.to(channelId).emit("group-call:started", {
        channelId,
        roomName,
        callerId: userId,
        callerName,
        callerAvatar,
      });
    });

    // ========================================
    // 🎥 GROUP CALL ENDED
    // ========================================

    socket.on("group-call:end", (data) => {
      const { channelId, roomName } = data;

      console.log("📴 Group call ended:", data);

      socket.to(channelId).emit("group-call:ended", {
        channelId,
        roomName,
        userId,
      });
    });
   

    // 🔴 DISCONNECT
    socket.on("disconnect", () => {
      onlineUsers.delete(userId);
      io.emit("user-offline", userId);
      console.log("Disconnected:", userId);
      const userSockets = onlineUsers.get(userId);
      if (userSockets) {
        // Remove current socket
        userSockets.delete(socket.id);

        // If no sockets left → user offline
        if (userSockets.size === 0) {
          onlineUsers.delete(userId);

          io.emit("user-offline", {
            userId,
            online: false,
          });
        }
      }
      console.log("Online Users:", [...onlineUsers.keys()]);
    });
  });
};

export const isUserOnline = (userId) => {
  return onlineUsers.has(userId);
};

// =========================
// ✅ GET ALL ONLINE USERS
// =========================

export const getOnlineUsers = () => {
  return [...onlineUsers.keys()];
};
