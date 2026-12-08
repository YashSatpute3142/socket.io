function setupChatNamespace(io) {
    const chatNamespace = io.of("/chat");

    chatNamespace.on("connection", (socket) => {
        console.log("Chat namespace connected:", socket.id);

        socket.emit("chat:welcome", {
            message: "Welcome to the Chat Namespace!"
        });

        socket.on("chat:message", (data) => {
            if (
                !data ||
                typeof data.username !== "string" ||
                typeof data.message !== "string"
            ) {
                return;
            }

            const username = data.username.trim().slice(0, 20);
            const message = data.message.trim();

            if (!username || !message || message.length > 500) {
                return;
            }

            const messageData = {
                username,
                message,
                timestamp: new Date().toISOString()
            };

            console.log(
                `[CHAT] ${username}: ${message}`
            );

            // Send to everyone in the chat namespace,
            // including the sender.
            chatNamespace.emit("chat:receive", messageData);
        });

        socket.on("disconnect", (reason) => {
            console.log(
                "Chat namespace disconnected:",
                socket.id,
                reason
            );
        });
    });

    return chatNamespace;
}

module.exports = setupChatNamespace;