const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const setupChatNamespace = require("./namespaces/chatNameSpaces");
const setupAdminNamespace = require("./namespaces/adminNameSpace");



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

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log("Available namespaces:");
    console.log("/chat");
    console.log("/admin");
});