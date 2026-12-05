
const socket = io("http://localhost:3000");

const status = document.getElementById("status");
const welcome = document.getElementById("welcome");

const usernameInput = document.getElementById("username");
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");

const messages = document.getElementById("messages");
const error = document.getElementById("error");

socket.on("connect", () => {

    status.textContent = "Connected";
    status.style.color = "#22c55e";

});

socket.on("welcome", (data) => {

    welcome.textContent = data.message;

});

messageForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const username = usernameInput.value.trim();
    const message = messageInput.value.trim();

    if (!username || !message) {
        error.textContent = "Enter username and message";
        return;
    }

    socket.emit("send-message", {
        username,
        message
    });

    messageInput.value = "";
    error.textContent = "";

});

// Every connected client listens for this event
socket.on("new-message", (data) => {

    const messageElement = document.createElement("div");

    const nameElement = document.createElement("strong");
    nameElement.textContent = data.username;

    const textElement = document.createElement("p");
    textElement.textContent = data.message;

    const timeElement = document.createElement("small");
    timeElement.textContent =
        new Date(data.timestamp).toLocaleTimeString();

    messageElement.append(
        nameElement,
        textElement,
        timeElement
    );

    messageElement.className = "message";

    messages.appendChild(messageElement);

});

socket.on("message-error", (data) => {

    error.textContent = data.error;

});

socket.on("disconnect", () => {

    status.textContent = "Disconnected";
    status.style.color = "#ef4444";

});
