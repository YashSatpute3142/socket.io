
import messageService from "../services/session23MessageService.js";

function registerSession23Handlers(socket, namespace) {
    const user = socket.data.user;

    socket.on("typing:start", (data) => {
        const recipientId = data?.recipientId;

        if (
            !["user-101", "admin-101"].includes(recipientId) ||
            recipientId === user.id
        ) {
            return;
        }

        namespace.to(`user:${recipientId}`).emit("typing:status", {
            userId: user.id,
            username: user.username,
            isTyping: true
        });
    });

    socket.on("typing:stop", (data) => {
        const recipientId = data?.recipientId;

        if (
            !["user-101", "admin-101"].includes(recipientId) ||
            recipientId === user.id
        ) {
            return;
        }

        namespace.to(`user:${recipientId}`).emit("typing:status", {
            userId: user.id,
            username: user.username,
            isTyping: false
        });
    });

    socket.on("chat:send", async (data, callback) => {
        if (typeof callback !== "function") return;

        try {
            const result = await messageService.sendMessage(user, data);

            if (!result.success) {
                return callback(result);
            }

            const savedMessage = result.data;

            namespace
                .to(`user:${savedMessage.recipientId}`)
                .emit("message:new", savedMessage);

            callback({
                success: true,
                message: "Message saved successfully",
                data: savedMessage
            });
        } catch (error) {
            console.error("Message send error:", error.message);

            callback({
                success: false,
                message: "Unable to send message"
            });
        }
    });

    socket.on("message:delivered", async (data) => {
        try {
            const updatedMessage = await messageService.markDelivered(
                data?.messageId,
                user.id
            );

            if (!updatedMessage) return;

            namespace
                .to(`user:${updatedMessage.senderId}`)
                .emit("receipt:delivered", {
                    messageId: updatedMessage._id,
                    deliveredAt: updatedMessage.deliveredAt
                });
        } catch (error) {
            console.error("Delivery receipt error:", error.message);
        }
    });

    socket.on("message:read", async (data) => {
        try {
            const updatedMessage = await messageService.markRead(
                data?.messageId,
                user.id
            );

            if (!updatedMessage) return;

            namespace
                .to(`user:${updatedMessage.senderId}`)
                .emit("receipt:read", {
                    messageId: updatedMessage._id,
                    readAt: updatedMessage.readAt
                });
        } catch (error) {
            console.error("Read receipt error:", error.message);
        }
    });

    socket.on("chat:history", async (data, callback) => {
        if (typeof callback !== "function") return;

        try {
            const messages = await messageService.getConversation(
                user.id,
                data?.recipientId
            );

            callback({
                success: true,
                messages
            });
        } catch (error) {
            console.error("Chat history error:", error.message);

            callback({
                success: false,
                message: "Unable to load conversation"
            });
        }
    });
}

export default registerSession23Handlers;
