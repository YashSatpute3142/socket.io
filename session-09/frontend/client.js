
const socket = io("http://localhost:3000");

const status = document.getElementById("status");

const roomInput = document.getElementById("room-input");
const messageInput = document.getElementById("message-input");

const joinBtn = document.getElementById("join-btn");
const leaveBtn = document.getElementById("leave-btn");
const refreshBtn = document.getElementById("refresh-btn");
const sendBtn = document.getElementById("send-btn");

const roomList = document.getElementById("room-list");
const messages = document.getElementById("messages");
const error = document.getElementById("error");

let currentRooms = [];

socket.on("connect", () => {

    status.textContent = "Connected";

    socket.emit("get-rooms");

});

socket.on("disconnect", () => {

    status.textContent = "Disconnected";

});

joinBtn.addEventListener("click", () => {

    const room = roomInput.value.trim();

    if (!room) {
        error.textContent = "Enter a room name";
        return;
    }

    error.textContent = "";

    socket.emit("join-room", room);

});

leaveBtn.addEventListener("click", () => {

    const room = roomInput.value.trim();

    if (!room) {
        error.textContent = "Enter a room name";
        return;
    }

    socket.emit("leave-room", room);

});

refreshBtn.addEventListener("click", () => {

    socket.emit("get-rooms");

});

sendBtn.addEventListener("click", () => {

    const room = roomInput.value.trim();

    const message = messageInput.value.trim();

    if (!room || !message) {
        error.textContent = "Enter room and message";
        return;
    }

    socket.emit("send-room-message", {
        room,
        message
    });

    messageInput.value = "";

});

socket.on("room-joined", (data) => {

    error.textContent = "";

    console.log(data.message);

});

socket.on("room-left", (data) => {

    console.log(data.message);

});

socket.on("room-list", (data) => {

    currentRooms = data.rooms;

    roomList.innerHTML = "";

    currentRooms.forEach((room) => {

        const li = document.createElement("li");

        li.textContent = room;

        roomList.appendChild(li);

    });

});

socket.on("room-message", (data) => {

    const messageElement = document.createElement("div");

    messageElement.className = "message";

    const messageText = document.createElement("p");

    messageText.textContent =
        `[${data.room}] ${data.message}`;

    const time = document.createElement("small");

    time.textContent =
        new Date(data.timestamp).toLocaleTimeString();

    messageElement.append(messageText, time);

    messages.prepend(messageElement);

});

socket.on("room-error", (data) => {

    error.textContent = data.message;

});
