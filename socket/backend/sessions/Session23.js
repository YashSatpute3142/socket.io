
import jwt from "jsonwebtoken";
import messageService from "../services/session23MessageService.js";
import registerSession23Handlers from "../handlers/session23MessageHandlers.js";

function setupSession23(io) {
    const namespace = io.of("/receipts");

    namespace.use((socket, next) => {
        const token = socket.handshake.auth?.token;

        if (!token) {
            return next(new Error("Authentication required"));
        }

        try {
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            socket.data.user = {
                id: decoded.sub,
                username: decoded.username,
                role: decoded.role
            };

            next();
        } catch (error) {
            next(new Error("Invalid or expired token"));
        }
    });

    namespace.on("connection", async (socket) => {
        const user = socket.data.user;

        socket.join(`user:${user.id}`);

        socket.emit("chat:welcome", {
            message: "Connected to advanced chat",
            user
        });

        registerSession23Handlers(socket, namespace);

        console.log(`${user.username} connected to receipts namespace`);

        try {
            const pendingMessages =
                await messageService.getPendingMessages(user.id);

            pendingMessages.forEach((message) => {
                socket.emit("message:new", message);
            });
        } catch (error) {
            console.error("Pending messages error:", error.message);
        }

        socket.on("disconnect", () => {
            console.log(`${user.username} disconnected from receipts namespace`);
        });
    });
}

export default setupSession23;
