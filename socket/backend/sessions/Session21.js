
import jwt from "jsonwebtoken";
import registerSession21Handlers from "../handlers/session21MessageHandlers.js";

function setupSession21(io) {
    const namespace = io.of("/database-chat");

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

    namespace.on("connection", (socket) => {
        const user = socket.data.user;

        socket.join(`user:${user.id}`);

        socket.emit("db-chat:welcome", {
            message: "Connected to MongoDB chat",
            user
        });

        registerSession21Handlers(socket, namespace);

        console.log(`${user.username} connected to database chat`);

        socket.on("disconnect", () => {
            console.log(`${user.username} disconnected from database chat`);
        });
    });
}

export default setupSession21;
