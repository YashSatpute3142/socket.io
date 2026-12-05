
const socket = io("http://localhost:3000", {
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000
});

const status = document.getElementById("status");
const socketId = document.getElementById("socket-id");
const transport = document.getElementById("transport");
const attempts = document.getElementById("attempts");
const serverMessage = document.getElementById("server-message");

const logs = document.getElementById("logs");

const disconnectBtn = document.getElementById("disconnect-btn");
const connectBtn = document.getElementById("connect-btn");

let reconnectCount = 0;

// Display logs in the browser
function addLog(message) {

    const log = document.createElement("p");

    log.className = "log";

    log.textContent =
        `${new Date().toLocaleTimeString()} - ${message}`;

    logs.prepend(log);

}

// Update connection status
function updateStatus(message, className) {

    status.textContent = message;

    status.className = `status ${className}`;

}

// Connection established
socket.on("connect", () => {

    updateStatus("Connected", "connected");

    socketId.textContent = socket.id;

    reconnectCount = 0;

    attempts.textContent = reconnectCount;

    addLog(`Connected. Socket ID: ${socket.id}`);

    // Inspect current transport
    transport.textContent =
        socket.io.engine.transport.name;

    // Observe transport upgrades
    socket.io.engine.on("upgrade", (newTransport) => {

        transport.textContent = newTransport.name;

        addLog(`Transport upgraded to ${newTransport.name}`);

    });

});

// Receive server message
socket.on("server-notice", (data) => {

    serverMessage.textContent = data.message;

    addLog(data.message);

});

// Disconnection
socket.on("disconnect", (reason) => {

    updateStatus("Disconnected", "disconnected");

    socketId.textContent = "Not connected";

    transport.textContent = "Not connected";

    addLog(`Disconnected. Reason: ${reason}`);

});

// Connection error
socket.on("connect_error", (error) => {

    updateStatus("Connection Error", "disconnected");

    addLog(`Connection error: ${error.message}`);

});

// Manager reconnection events
socket.io.on("reconnect_attempt", (attempt) => {

    reconnectCount = attempt;

    attempts.textContent = reconnectCount;

    updateStatus("Reconnecting...", "connecting");

    addLog(`Reconnection attempt: ${attempt}`);

});

socket.io.on("reconnect", (attempt) => {

    addLog(`Reconnected after ${attempt} attempts`);

});

socket.io.on("reconnect_error", (error) => {

    addLog(`Reconnection error: ${error.message}`);

});

socket.io.on("reconnect_failed", () => {

    updateStatus("Reconnection Failed", "disconnected");

    addLog("Maximum reconnection attempts reached");

});

// Manually disconnect
disconnectBtn.addEventListener("click", () => {

    socket.disconnect();

    addLog("Manual disconnection requested");

});

// Manually connect
connectBtn.addEventListener("click", () => {

    if (!socket.connected) {

        socket.connect();

        updateStatus("Connecting...", "connecting");

        addLog("Manual connection requested");

    }

});
