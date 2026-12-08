
const socket = io("http://localhost:3000");

const status = document.getElementById("status");
const usernameInput = document.getElementById("username");
const roomSelect = document.getElementById("room");
const roomsDisplay = document.getElementById("rooms");
const messages = document.getElementById("messages");

let currentRooms = [];

socket.on("connect", () => {
    status.textContent = "Connected: " + socket.id;

    status.classList.remove("disconnected");
    status.classList.add("connected");
});

socket.on("disconnect", () => {
    status.textContent = "Disconnected";
    status.classList.remove("connected");
    status.classList.add("disconnected");
});
function getUsername() {
    return usernameInput.value.trim();
}

function getSelectedRoom() {
    return roomSelect.value;
}

function displayMessage(text, own = false) {
    const div = document.createElement("div");

    div.className = own
        ? "message own-message"
        : "message";
    div.textContent = text;

    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

function displayNotice(text, type = "info") {
    const div = document.createElement("div");

    div.className = type === "error"
        ? "notice error-notice"
        : "notice";
    div.textContent = text;

    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

// JOIN ROOM
document.getElementById("joinBtn").addEventListener("click", () => {
    const username = getUsername();
    const room = getSelectedRoom();

    if (!username) {
        alert("Enter your username first");
        return;
    }

    socket.emit("join-room", {
        username,
        room
    });
});

// LEAVE ROOM
document.getElementById("leaveBtn").addEventListener("click", () => {
    socket.emit("leave-room", {
        room: getSelectedRoom()
    });
});

// REFRESH ROOMS
document.getElementById("refreshBtn").addEventListener("click", () => {
    socket.emit("get-rooms");
});

// ROOM JOINED
socket.on("room-joined", (data) => {
    currentRooms = data.rooms.filter(
        room => room !== socket.id
    );
    roomsDisplay.textContent = currentRooms.join(", ") || "None";

    displayNotice(`You joined ${data.room}`);
});

// ROOM LEFT
socket.on("room-left", (data) => {
    currentRooms = data.rooms.filter(
        room => room !== socket.id
    );

    roomsDisplay.textContent = currentRooms.join(", ") || "None";

    displayNotice(`You left ${data.room}`);
});

// ROOM LIST
socket.on("room-list", (data) => {
    currentRooms = data.rooms;

    roomsDisplay.textContent =
        currentRooms.join(", ") || "None";

    displayNotice("Room list refreshed");
});

// OTHER MEMBER JOINED
socket.on("member-joined", (data) => {
    displayNotice(data.message);
});

// OTHER MEMBER LEFT
socket.on("member-left", (data) => {
    displayNotice(data.message);
});
// SEND ROOM MESSAGE
document.getElementById("sendBtn").addEventListener("click", () => {
    const username = getUsername();
    const room = getSelectedRoom();
    const message = document.getElementById("message").value.trim();

    if (!username || !message) {
        alert("Enter username and message");
        return;
    }

    if (!currentRooms.includes(room)) {
        alert("Join this room first");
        return;
    }
    socket.emit("send-room-message", {
        username,
        room,
        message
    });

    // Display your own message locally.
    displayMessage(`You: ${message}`, true);

    document.getElementById("message").value = "";
});

// RECEIVE ROOM MESSAGE
socket.on("room-message", (data) => {
    displayMessage(
        `[${data.room}] ${data.username}: ${data.message}`
    );
});

// SEND TO MULTIPLE ROOMS
document.getElementById("announcementBtn").addEventListener("click", () => {
    const username = getUsername();
    const message = document.getElementById("announcement").value.trim();

    if (!username || !message) {
        alert("Enter username and announcement");
        return;
    }

    socket.emit("send-multi-room-announcement", {
        username,
        message
    });

    document.getElementById("announcement").value = "";
});

// RECEIVE MULTI-ROOM ANNOUNCEMENT
socket.on("multi-room-announcement", (data) => {
    displayNotice(
        `[JavaScript + React] ${data.username}: ${data.message}`
    );
});

// SERVER ERRORS
socket.on("room-error", (message) => {
    displayNotice("Error: " + message, "error");
});
