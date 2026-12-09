
import jwt from "jsonwebtoken";

function setupSession15(io) {
    const jwtNamespace = io.of("/jwt");

    // Demo users. Real applications use a database
    // and securely hashed passwords.
    const users = [
        {
            id: "user-101",
            username: "student",
            password: "student123",
            role: "student"
        },
        {
            id: "admin-101",
            username: "admin",
            password: "admin123",
            role: "admin"
        }
    ];

    // HTTP login is handled in server.js.
    // This middleware protects the Socket.IO namespace.
    jwtNamespace.use((socket, next) => {
        const token = socket.handshake.auth.token;

        if (!token) {
            const error = new Error("JWT token is required");
            error.data = { code: "TOKEN_MISSING" };
            return next(error);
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
            const authError = new Error(
                error.name === "TokenExpiredError"
                    ? "JWT token has expired"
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

    jwtNamespace.on("connection", (socket) => {
        const user = socket.data.user;

        console.log(`${user.username} connected using JWT`);

        socket.emit("jwt:welcome", {
            message: `Welcome ${user.username}!`,
            user: {
                username: user.username,
                role: user.role
            }
        });

        socket.on("jwt:student-action", (callback) => {
            if (typeof callback !== "function") return;

            callback({
                success: true,
                message: "Authenticated action completed"
            });
        });

        socket.on("jwt:admin-action", (callback) => {
            if (typeof callback !== "function") return;

            if (user.role !== "admin") {
                return callback({
                    success: false,
                    message: "Admin permission required"
                });
            }

            callback({
                success: true,
                message: "Admin action completed successfully"
            });
        });

        socket.on("disconnect", (reason) => {
            console.log(`${user.username} disconnected:`, reason);
        });
    });
}

export default setupSession15;
