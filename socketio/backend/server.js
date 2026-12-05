
// const express = require("express");
// const http = require("http");
// const { Server } = require("socket.io");

// const app = express();

// const server = http.createServer(app);
// let clientCount = 0;

// const io = new Server(server, {
//     cors: {
//         origin: "http://127.0.0.1:5500",
//         methods: ["GET", "POST"]
//     }
// });

// const PORT = 3000;

// app.get("/", (req, res) => {
//     res.send("Socket.IO backend is running!");
// });

// io.on("connection", (socket) => {

//     console.log("Client connected:", socket.id);
//     clientCount++;
//     console.log("Client Count: ", clientCount);

//     // Server sends a welcome event
//     socket.emit("welcome", {
//         message: "Welcome to Socket.IO!",
//         socketId: socket.id
//     });

//     // Server listens for a message from the client
//     socket.on("send-message", (data) => {

//         console.log("Message from client:", data);

//         // Server responds to the same client
//         socket.emit("message-received", {
//             text: data,
//             senderId: socket.id,
//             time: new Date().toLocaleTimeString()
//         });

//     });

//     socket.on("disconnect", (reason) => {
//         console.log("Client disconnected:", socket.id, reason);
//     });

// });

// server.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
// });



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
    res.send("Socket.IO backend is running!");
});

io.on("connection", (socket) => {

    console.log("Client connected:", socket.id);


    socket.emit("welcome", {
        message: "Welcome to the group chat!",
        socketId: socket.id
    });

    socket.on("send-message", (data) => {

        if (
            !data ||
            typeof data.username !== "string" ||
            typeof data.message !== "string"
        ) {
            socket.emit("message-error", {
                error: "Invalid message data"
            });

            return;
        }

        const username = data.username.trim();
        const message = data.message.trim();

        if (
            !username ||
            !message ||
            username.length > 30 ||
            message.length > 500
        ) {
            socket.emit("message-error", {
                error: "Invalid username or message"
            });

            return;
        }

        const messageData = {
            username,
            message,
            senderId: socket.id,
            timestamp: new Date().toISOString()
        };

        console.log(`${username}: ${message}`);

        // Send message to EVERY connected client
        // io.emit("new-message", messageData);

        // only sender recive the message
        socket.emit("new-message", messageData);

        // all excpet sender
        // socket.broadcast.emit("new-message", messageData);


    });

    socket.on("disconnect", (reason) => {
        console.log("Client disconnected:", socket.id, reason);
    });


});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
