
const socket = io("http://localhost:3000");

const status = document.getElementById("status");
const welcome = document.getElementById("welcome");

const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");

const messages = document.getElementById("messages");

// Connection event
socket.on("connect", () => {

    status.textContent = `Connected: ${socket.id}`;
    status.style.color = "#22c55e";

});

// Listen for welcome event
socket.on("welcome", (data) => {

    welcome.textContent =
        `${data.message} Your ID: ${data.socketId}`;

});

// Send message to server
messageForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const message = messageInput.value.trim();

    if (!message) return;

    socket.emit("send-message", message);

    messageInput.value = "";

});

// Receive server response
socket.on("message-received", (data) => {

    const messageElement = document.createElement("p");

    messageElement.textContent =
        `${data.text} — ${data.time}`;

    messages.prepend(messageElement);

});

// Disconnect event
socket.on("disconnect", () => {

    status.textContent = "Disconnected";
    status.style.color = "#ef4444";

});
