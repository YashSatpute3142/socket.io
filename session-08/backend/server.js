
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app)

const io = new Server(server, {
    cors: {
        origin: "http://127.0.0.1:5500",
        methods: ["GET", "POST"]
    }
})

const PORT = 3000;

app.get("/", (req, res) => {
    res.send("Session 08")
})

io.on("connection", (socket) => {
    console.log("Client connected: ", socket.id);

    socket.emit("server-notice", {
        message:"You are connected to the server!"
    })

    socket.on("disconnected", (reason) => {
        console.log("Client disconnected: ", socket.id);
        console.log("Reason: ", reason);
    })
    
})

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});