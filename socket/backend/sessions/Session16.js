
import jwt from "jsonwebtoken";

function setupSession16(io) {
    const privateNamespace = io.of("/private-chat");

    // Demo user IDs from Session 15
    const allowedUsers = [
        "user-101",
        "admin-101"
    ];

    // Authenticate the Socket.IO connection
    privateNamespace.use((socket, next) => {
        const token = socket.handshake.auth.token;

        if (!token) {
            const error = new Error("Authentication token required");
            error.data = { code: "TOKEN_MISSING" };
            return next(error);
        }

        try {
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            if (!allowedUsers.includes(decoded.sub)) {
                const error = new Error("User is not allowed");
                error.data = { code: "USER_NOT_ALLOWED" };
                return next(error);
            }

            socket.data.user = {
                id: decoded.sub,
                username: decoded.username,
                role: decoded.role
            };

            next();
        } catch (error) {
            const authError = new Error(
                error.name === "TokenExpiredError"
                    ? "JWT token expired"
                    : "Invalid JWT token"
            );

            authError.data = {
                code: error.name === "TokenExpiredError"
                    ? "TOKEN_EXPIRED"
                    : "TOKEN_INVALID"
            };

            next(authError);
        }
    });

    privateNamespace.on("connection", (socket) => {
        const user = socket.data.user;

        // Each user gets a private room
        const privateRoom = `user:${user.id}`;

        socket.join(privateRoom);

        console.log(
            `${user.username} joined private room: ${privateRoom}`
        );

        socket.emit("private:welcome", {
            message: "Connected to private messaging",
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });

        // Send a private message to another user
        socket.on("private:send", (data, callback) => {
            if (typeof callback !== "function") return;

            const recipientId = data?.recipientId;
            const message = data?.message?.trim();

            if (!recipientId || !allowedUsers.includes(recipientId)) {
                return callback({
                    success: false,
                    message: "Invalid recipient"
                });
            }

            if (recipientId === user.id) {
                return callback({
                    success: false,
                    message: "You cannot message yourself"
                });
            }

            if (
                typeof message !== "string" ||
                message.length === 0 ||
                message.length > 1000
            ) {
                return callback({
                    success: false,
                    message: "Message must contain 1 to 1000 characters"
                });
            }

            const messageData = {
                messageId: `${Date.now()}-${socket.id}`,
                from: {
                    id: user.id,
                    username: user.username
                },
                to: recipientId,
                message,
                timestamp: new Date().toISOString()
            };

            const recipientRoom = `user:${recipientId}`;

            // Deliver only to the recipient's private room
            privateNamespace
                .to(recipientRoom)
                .emit("private:receive", messageData);

            callback({
                success: true,
                message: "Message accepted by server",
                data: messageData
            });

            console.log(
                `${user.username} sent a private message to ${recipientId}`
            );
        });

        socket.on("disconnect", (reason) => {
            console.log(
                `${user.username} disconnected:`,
                reason
            );
        });
    });
}

export default setupSession16;
