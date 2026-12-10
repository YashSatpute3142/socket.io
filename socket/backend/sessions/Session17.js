
import jwt from "jsonwebtoken";

function setupSession17(io) {
    const namespace = io.of("/recovery");

    const allowedUsers = ["user-101", "admin-101"];

    // JWT authentication
    namespace.use((socket, next) => {
        const token = socket.handshake.auth.token;

        if (!token) {
            const error = new Error("Authentication token required");
            error.data = { code: "TOKEN_REQUIRED" };
            return next(error);
        }

        try {
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            if (!allowedUsers.includes(decoded.sub)) {
                const error = new Error("User not allowed");
                error.data = { code: "USER_NOT_ALLOWED" };
                return next(error);
            }

            socket.data.user = {
                id: decoded.sub,
                username: decoded.username,
                role: decoded.role
            };

            next();
        } catch (err) {
            const error = new Error("Invalid or expired token");
            error.data = { code: "INVALID_TOKEN" };
            next(error);
        }
    });

    namespace.on("connection", (socket) => {
        const user = socket.data.user;

        const userRoom = `user:${user.id}`;

        socket.join(userRoom);

        console.log(`${user.username} connected`);
        console.log("Socket ID:", socket.id);
        console.log("Recovered:", socket.recovered);

        socket.emit("recovery:welcome", {
            message: "Connected to recovery namespace",
            user,
            recovered: socket.recovered
        });

        // Send a message to another user's room
        socket.on("recovery:send", (data, callback) => {
            if (typeof callback !== "function") {
                return;
            }

            const recipientId = data?.recipientId;

            const message =
                typeof data?.message === "string"
                    ? data.message.trim()
                    : "";

            if (!allowedUsers.includes(recipientId)) {
                return callback({
                    success: false,
                    message: "Invalid recipient"
                });
            }

            if (recipientId === user.id) {
                return callback({
                    success: false,
                    message: "Cannot send a message to yourself"
                });
            }

            if (!message || message.length > 1000) {
                return callback({
                    success: false,
                    message: "Message must contain 1–1000 characters"
                });
            }

            const messageData = {
                messageId: `${Date.now()}-${socket.id}`,
                from: {
                    id: user.id,
                    username: user.username
                },
                message,
                timestamp: new Date().toISOString()
            };

            namespace
                .to(`user:${recipientId}`)
                .emit("recovery:message", messageData);

            callback({
                success: true,
                message: "Message accepted by server"
            });
        });

        socket.on("disconnect", (reason) => {
            console.log(`${user.username} disconnected:`, reason);
        });
    });
}

export default setupSession17;
