
import jwt from "jsonwebtoken";
import presenceService from "../services/session22PresenceService.js";

function setupSession22(io) {
    const namespace = io.of("/presence");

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

        const result = presenceService.addUserSocket({
            ...user,
            socketId: socket.id
        });

        console.log(`${user.username} connected`);

        // Send the current online users to this client.
        socket.emit("presence:state", result.onlineUsers);

        // Notify everyone only if this user became newly online.
        if (result.becameOnline) {
            namespace.emit("presence:changed", {
                userId: user.id,
                username: user.username,
                status: "online"
            });
        }

        // Allow clients to request a fresh presence list.
        socket.on("presence:request", () => {
            socket.emit(
                "presence:state",
                presenceService.getOnlineUsers()
            );
        });

        socket.on("disconnect", () => {
            const result = presenceService.removeUserSocket(
                user.id,
                socket.id
            );

            console.log(`${user.username} disconnected`);

            // Mark offline only when the final socket is gone.
            if (result.wentOffline) {
                namespace.emit("presence:changed", {
                    userId: user.id,
                    username: user.username,
                    status: "offline"
                });
            }
        });
    });
}

export default setupSession22;
