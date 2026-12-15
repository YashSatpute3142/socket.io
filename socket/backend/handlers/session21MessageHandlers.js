
import messageService from "../services/session21MessageService.js";

function registerSession21Handlers(socket, namespace) {
    const user = socket.data.user;

    socket.on("db-message:send", async (data, callback) => {
        if (typeof callback !== "function") return;

        try {
            const result = await messageService.sendMessage(user, data);

            if (!result.success) {
                return callback(result);
            }

            const messageData = result.data;

            namespace
                .to(`user:${messageData.recipientId}`)
                .emit("db-message:receive", messageData);

            callback({
                success: true,
                message: "Message stored in MongoDB",
                data: messageData
            });
        } catch (error) {
            console.error("Message send error:", error.message);

            callback({
                success: false,
                message: "Unable to send message"
            });
        }
    });

    socket.on("db-message:history", async (data, callback) => {
        if (typeof callback !== "function") return;

        try {
            const result = await messageService.getConversation(
                user.id,
                data?.recipientId
            );

            callback(result);
        } catch (error) {
            console.error("Message history error:", error.message);

            callback({
                success: false,
                message: "Unable to load conversation"
            });
        }
    });
}

export default registerSession21Handlers;
