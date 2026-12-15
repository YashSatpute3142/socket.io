
import jwt from "jsonwebtoken";

function session20Auth(socket, next) {
    const token = socket.handshake.auth.token;

    if (!token) {
        const error = new Error("Authentication required");
        error.data = { code: "TOKEN_REQUIRED" };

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
    } catch {
        const error = new Error("Invalid or expired token");
        error.data = { code: "INVALID_TOKEN" };

        next(error);
    }
}

export default session20Auth;
