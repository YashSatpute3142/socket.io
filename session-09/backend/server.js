
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://127.0.0.1:5500",
        methods: ["GET", "POST"]
    }
});

const PORT = 3000;

app.get("/", (req, res) => {
    res.send("Session 09 - Room Management Server");
});

io.on("connection", (socket) => {

    console.log("Client connected:", socket.id);

    // Join a room
    socket.on("join-room", async (roomName) => {

        if (
            typeof roomName !== "string" ||
            !roomName.trim() ||
            roomName.length > 30
        ) {
            socket.emit("room-error", {
                message: "Invalid room name"
            });

            return;
        }

        const room = roomName.trim().toLowerCase();

        await socket.join(room);

        console.log(`${socket.id} joined ${room}`);

        socket.emit("room-joined", {
            room,
            message: `You joined ${room}`
        });

        socket.emit("room-list", {
            rooms: [...socket.rooms]
        });

    });

    // Leave a room
    socket.on("leave-room", async (roomName) => {

        if (typeof roomName !== "string") {
            return;
        }

        const room = roomName.trim().toLowerCase();

        if (room === socket.id) {
            return;
        }

        await socket.leave(room);

        console.log(`${socket.id} left ${room}`);

        socket.emit("room-left", {
            room,
            message: `You left ${room}`
        });

        socket.emit("room-list", {
            rooms: [...socket.rooms]
        });

    });

    // Send message to a particular room
    socket.on("send-room-message", (data) => {

        if (
            !data ||
            typeof data.room !== "string" ||
            typeof data.message !== "string" ||
            !data.room.trim() ||
            !data.message.trim() ||
            data.message.length > 500
        ) {
            socket.emit("room-error", {
                message: "Invalid message data"
            });

            return;
        }

        const room = data.room.trim().toLowerCase();

        // Only allow room members to send messages there
        if (!socket.rooms.has(room)) {
            socket.emit("room-error", {
                message: "You must join this room first"
            });

            return;
        }

        const messageData = {
            room,
            message: data.message.trim(),
            senderId: socket.id,
            timestamp: new Date().toISOString()
        };

        console.log(`Message in ${room}: ${messageData.message}`);

        io.to(room).emit("room-message", messageData);

    });

    // Display room membership
    socket.on("get-rooms", () => {

        socket.emit("room-list", {
            rooms: [...socket.rooms]
        });

    });

    socket.on("disconnect", (reason) => {

        console.log("Client disconnected:", socket.id, reason);

    });

});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
