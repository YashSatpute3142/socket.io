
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

const allowedRooms = [
    "javascript",
    "react",
    "nodejs"
];

app.get("/", (req, res) => {
    res.send("Session 10 - Room-Based Messaging Server");
});

io.on("connection", (socket) => {
    console.log("Connected:", socket.id);

    // JOIN ROOM
    socket.on("join-room", async (data) => {
        if (!data || typeof data.room !== "string") {
            socket.emit("room-error", "Invalid room data");
            return;
        }

        const room = data.room.trim().toLowerCase();
        const username =
            typeof data.username === "string"
                ? data.username.trim().slice(0, 20)
                : "";

        if (!allowedRooms.includes(room) || !username) {
            socket.emit("room-error", "Invalid room or username");
            return;
        }

        if (socket.rooms.has(room)) {
            socket.emit("room-error", "You already joined this room");
            return;
        }

        await socket.join(room);

        console.log(`${username} joined ${room}`);

        socket.emit("room-joined", {
            room,
            username,
            rooms: [...socket.rooms]
        });

        // Notify other members, not the joining user
        socket.to(room).emit("member-joined", {
            username,
            room,
            message: `${username} joined ${room}`
        });
    });

    // LEAVE ROOM
    socket.on("leave-room", async (data) => {
        if (!data || typeof data.room !== "string") return;

        const room = data.room.trim().toLowerCase();

        if (!allowedRooms.includes(room)) return;

        if (!socket.rooms.has(room)) {
            socket.emit("room-error", "You are not in this room");
            return;
        }

        await socket.leave(room);

        socket.emit("room-left", {
            room,
            rooms: [...socket.rooms]
        });

        socket.to(room).emit("member-left", {
            room,
            message: `A member left ${room}`
        });
    });

    // SEND MESSAGE TO OTHER ROOM MEMBERS
    socket.on("send-room-message", (data) => {
        if (
            !data ||
            typeof data.room !== "string" ||
            typeof data.message !== "string" ||
            typeof data.username !== "string"
        ) {
            socket.emit("room-error", "Invalid message data");
            return;
        }

        const room = data.room.trim().toLowerCase();
        const message = data.message.trim();
        const username = data.username.trim().slice(0, 20);

        if (
            !allowedRooms.includes(room) ||
            !socket.rooms.has(room) ||
            !message ||
            message.length > 500 ||
            !username
        ) {
            socket.emit("room-error", "Cannot send message");
            return;
        }

        const messageData = {
            room,
            username,
            message,
            timestamp: new Date().toISOString()
        };

        console.log(`[${room}] ${username}: ${message}`);

        // Sender is excluded
        socket.to(room).emit("room-message", messageData);
    });

    // SEND ANNOUNCEMENT TO JAVASCRIPT OR REACT MEMBERS
    socket.on("send-multi-room-announcement", (data) => {
        if (
            !data ||
            typeof data.username !== "string" ||
            typeof data.message !== "string"
        ) {
            return;
        }

        const username = data.username.trim().slice(0, 20);
        const message = data.message.trim();

        if (!username || !message || message.length > 300) {
            return;
        }

        const announcement = {
            username,
            message,
            rooms: ["javascript", "react"],
            timestamp: new Date().toISOString()
        };

        // A socket in both rooms receives this only once
        io.to(["javascript", "react"]).emit(
            "multi-room-announcement",
            announcement
        );
    });

    socket.on("get-rooms", () => {
        socket.emit("room-list", {
            rooms: [...socket.rooms].filter(
                room => room !== socket.id
            )
        });
    });

    socket.on("disconnect", (reason) => {
        console.log("Disconnected:", socket.id, reason);
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
