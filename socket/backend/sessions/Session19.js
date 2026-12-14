
import jwt from "jsonwebtoken";

function setupSession19(io) {
    const namespace = io.of("/delivery");

    const allowedUsers = ["user-101", "admin-101"];

    // Demo-only idempotency store.
    // A production application should use a database
    // with a unique constraint on senderId + messageId.
    const processedMessages = new Map();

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
        } catch {
            const error = new Error("Invalid or expired token");
            error.data = { code: "INVALID_TOKEN" };
            next(error);
        }
    });

    namespace.on("connection", (socket) => {
        const user = socket.data.user;

        console.log(`${user.username} connected to delivery namespace`);

        socket.join(`user:${user.id}`);

        socket.on("delivery:send", (data, callback) => {
            if (typeof callback !== "function") {
                return;
            }

            const messageId = data?.messageId;
            const recipientId = data?.recipientId;

            const message =
                typeof data?.message === "string"
                    ? data.message.trim()
                    : "";

            if (
                typeof messageId !== "string" ||
                messageId.length < 1 ||
                messageId.length > 100
            ) {
                return callback({
                    success: false,
                    message: "Invalid message ID"
                });
            }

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

            const idempotencyKey = `${user.id}:${messageId}`;

            // Check whether this request was processed before.
            const existingMessage = processedMessages.get(
                idempotencyKey
            );

            if (existingMessage) {
                console.log("Duplicate request detected:", messageId);

                return callback({
                    success: true,
                    duplicate: true,
                    message: "Already processed",
                    data: existingMessage
                });
            }

            // Simulate successful message processing.
            const savedMessage = {
                messageId,
                from: {
                    id: user.id,
                    username: user.username
                },
                to: recipientId,
                message,
                timestamp: new Date().toISOString()
            };

            // Store before acknowledging.
            processedMessages.set(idempotencyKey, savedMessage);

            console.log("Message processed:", messageId);

            // Deliver only once, after the first successful processing.
            namespace
                .to(`user:${recipientId}`)
                .emit("delivery:receive", savedMessage);

            // Demonstrate an ACK being lost after processing.
            if (data.simulateAckLoss === true) {
                console.log("Simulating lost ACK for:", messageId);
                return;
            }

            callback({
                success: true,
                duplicate: false,
                message: "Message processed successfully",
                data: savedMessage
            });
        });

        socket.on("disconnect", () => {
            console.log(`${user.username} disconnected`);
        });
    });
}

export default setupSession19;

