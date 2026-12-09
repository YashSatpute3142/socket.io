import express from "express";
import http from "http";
import { Server } from "socket.io";

import setupChatNamespace from "./namespaces/chatNameSpaces.js";
import setupAdminNamespace from "./namespaces/adminNameSpace.js";

import setupAckNamespace from "./sessions/session12.js";
import setupSession13 from "./sessions/Session13.js";
import setupSession14 from "./sessions/Session14.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

const PORT = 3000;

app.get("/", (req, res) => {
    res.send("Socket.IO Session 11 - Namespaces Server");
});

// Create namespaces
setupChatNamespace(io);
setupAdminNamespace(io);
setupAckNamespace(io);
setupSession13(io);
setupSession14(io);

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);

    console.log("Available namespaces:");
    console.log("/chat");
    console.log("/admin");
    console.log("/ack");
    console.log("/errors");
    console.log("/protected");
});