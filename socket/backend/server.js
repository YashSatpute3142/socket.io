
import express from "express";
import http from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import "dotenv/config";
import cors from "cors";

import setupChatNamespace from "./namespaces/chatNameSpaces.js";
import setupAdminNamespace from "./namespaces/adminNameSpace.js";

import setupAckNamespace from "./sessions/session12.js";
import setupSession13 from "./sessions/Session13.js";
import setupSession14 from "./sessions/Session14.js";
import setupSession15 from "./sessions/Session15.js";
import setupSession16 from "./sessions/Session16.js";
import setupSession17 from "./sessions/Session17.js";
import setupSession18 from "./sessions/Session18.js";
import setupSession19 from "./sessions/Session19.js";

const app = express();
const server = http.createServer(app);

// Configure Express CORS
app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"]
}));


// Parse incoming JSON requests
app.use(express.json());

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3000;

// Home route
app.get("/", (req, res) => {
    res.send("Socket.IO Session 11-15 Server");
});

// Register namespaces and sessions
setupChatNamespace(io);
setupAdminNamespace(io);
setupAckNamespace(io);
setupSession13(io);
setupSession14(io);
setupSession15(io);
setupSession16(io);
setupSession17(io);
setupSession18(io);
setupSession19(io);

// JWT Login API
app.post("/api/login", (req, res) => {
    const { username, password } = req.body;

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

    const user = users.find(
        (item) =>
            item.username === username &&
            item.password === password
    );

    if (!user) {
        return res.status(401).json({
            success: false,
            message: "Invalid username or password"
        });
    }

    const token = jwt.sign(
        {
            username: user.username,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            subject: user.id,
            expiresIn: process.env.JWT_EXPIRES_IN || "15m"
        }
    );

    res.json({
        success: true,
        message: "Login successful",
        token,
        user: {
            id: user.id,
            username: user.username,
            role: user.role
        }
    });
});

// Start server
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);

    console.log("Available namespaces:");
    console.log("/chat");
    console.log("/admin");
    console.log("/ack");
    console.log("/errors");
    console.log("/protected");
    console.log("/jwt");
    console.log("/volatile");
    console.log("/delivery");
});
