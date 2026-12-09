
function setupSession14(io) {
    const protectedNamespace = io.of("/protected");

    // Middleware for the protected namespace
    protectedNamespace.use((socket, next) => {
        console.log("Middleware: Checking connection...");

        const token = socket.handshake.auth.token;

        if (!token) {
            const error = new Error("Authentication token missing");

            error.data = {
                code: "MISSING_TOKEN"
            };

            return next(error);
        }

        let user;

        if (token === "student-demo-token") {
            user = {
                id: "user-101",
                username: "Yash",
                role: "student"
            };
        } else if (token === "admin-demo-token") {
            user = {
                id: "admin-101",
                username: "Admin",
                role: "admin"
            };
        } else {
            const error = new Error("Invalid authentication token");

            error.data = {
                code: "INVALID_TOKEN"
            };

            return next(error);
        }

        // Store validated user information
        socket.data.user = user;

        console.log("Authentication successful:", user.username);

        next();
    });

    // Runs only after middleware accepts the connection
    protectedNamespace.on("connection", (socket) => {
        const user = socket.data.user;

        console.log(`${user.username} connected to protected namespace`);

        socket.emit("access:welcome", {
            success: true,
            message: `Welcome ${user.username}!`,
            user: {
                username: user.username,
                role: user.role
            }
        });

        // Normal protected action
        socket.on("access:student-action", (callback) => {
            if (typeof callback !== "function") return;

            callback({
                success: true,
                message: "Protected action completed successfully"
            });
        });

        // Admin-only action
        socket.on("access:request-admin", (callback) => {
            if (typeof callback !== "function") return;

            if (socket.data.user.role !== "admin") {
                return callback({
                    success: false,
                    message: "Access denied. Admin role required."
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

export default setupSession14;
