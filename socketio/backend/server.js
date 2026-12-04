
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);
let clientCount = 0;

const io = new Server(server, {
    cors: {
        origin: "http://127.0.0.1:5500",
        methods: ["GET", "POST"]
    }
});

const PORT = 3000;

app.get("/", (req, res) => {
    res.send("Socket.IO backend is running!");
});

io.on("connection", (socket) => {

    console.log("Client connected:", socket.id);
    clientCount++;
    console.log("Client Count: ", clientCount);

    // Server sends a welcome event
    socket.emit("welcome", {
        message: "Welcome to Socket.IO!",
        socketId: socket.id
    });

    // Server listens for a message from the client
    socket.on("send-message", (data) => {

        console.log("Message from client:", data);

        // Server responds to the same client
        socket.emit("message-received", {
            text: data,
            senderId: socket.id,
            time: new Date().toLocaleTimeString()
        });

    });

    socket.on("disconnect", (reason) => {
        console.log("Client disconnected:", socket.id, reason);
    });

});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
