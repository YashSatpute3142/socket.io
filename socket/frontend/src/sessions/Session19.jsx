
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session19.css";

function Session19() {
    const socketRef = useRef(null);

    const [username, setUsername] = useState("student");
    const [password, setPassword] = useState("student123");
    const [user, setUser] = useState(null);
    const [token, setToken] = useState("");

    const [recipientId, setRecipientId] = useState("admin-101");
    const [message, setMessage] = useState("");
    const [simulateAckLoss, setSimulateAckLoss] = useState(false);

    const [connected, setConnected] = useState(false);
    const [sending, setSending] = useState(false);
    const [messages, setMessages] = useState([]);
    const [logs, setLogs] = useState([]);
    const [error, setError] = useState("");

    function addLog(text) {
        setLogs((previous) => [
            `${new Date().toLocaleTimeString()} - ${text}`,
            ...previous
        ]);
    }

    async function handleLogin(event) {
        event.preventDefault();
        setError("");

        try {
            const response = await fetch("http://localhost:3000/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }

            setToken(data.token);
            setUser(data.user);
            setMessages([]);
            setLogs([]);

        } catch (err) {
            setError(err.message);
        }
    }

    function connectSocket() {
        if (!token) return;

        if (socketRef.current) {
            socketRef.current.connect();
            return;
        }

        const socket = io("http://localhost:3000/delivery", {
            auth: { token }
        });

        socketRef.current = socket;

        socket.on("connect", () => {
            setConnected(true);
            addLog("Connected to delivery namespace");
        });

        socket.on("disconnect", (reason) => {
            setConnected(false);
            addLog(`Disconnected: ${reason}`);
        });

        socket.on("connect_error", (err) => {
            addLog(`Connection error: ${err.message}`);
        });

        socket.on("delivery:receive", (data) => {
            setMessages((previous) => [
                ...previous,
                {
                    ...data,
                    direction: "received"
                }
            ]);

            addLog(`Received message: ${data.messageId}`);
        });
    }

    async function sendMessage(event) {
        event.preventDefault();

        const socket = socketRef.current;

        if (!socket?.connected) {
            setError("Connect to the server first");
            return;
        }

        const trimmedMessage = message.trim();

        if (!trimmedMessage) {
            setError("Enter a message");
            return;
        }

        // Generate ONE ID for the entire operation.
        // Every retry will reuse this exact ID.
        const messageId = crypto.randomUUID();

        const payload = {
            messageId,
            recipientId,
            message: trimmedMessage,
            simulateAckLoss
        };

        setSending(true);
        setError("");

        try {
            let acknowledged = false;

            for (let attempt = 1; attempt <= 3; attempt++) {
                if (!socket.connected) {
                    throw new Error("Disconnected before acknowledgement");
                }

                addLog(`Sending attempt ${attempt}: ${messageId}`);

                const result = await new Promise((resolve) => {
                    socket.timeout(3000).emit(
                        "delivery:send",
                        payload,
                        (timeoutError, response) => {
                            resolve({
                                timeoutError,
                                response
                            });
                        }
                    );
                });

                if (result.timeoutError) {
                    addLog(`Attempt ${attempt} timed out`);

                    if (attempt === 3) {
                        throw new Error(
                            "No acknowledgement after 3 attempts"
                        );
                    }

                    continue;
                }

                if (!result.response?.success) {
                    throw new Error(
                        result.response?.message || "Message failed"
                    );
                }

                acknowledged = true;

                if (result.response.duplicate) {
                    addLog("Server detected duplicate and returned previous result");
                } else {
                    addLog("Server acknowledged the message");
                }

                setMessages((previous) => [
                    ...previous,
                    {
                        ...result.response.data,
                        direction: "sent"
                    }
                ]);

                break;
            }

            if (acknowledged) {
                setMessage("");
            }

        } catch (err) {
            setError(err.message);
            addLog(err.message);
        } finally {
            setSending(false);
        }
    }

    function logout() {
        socketRef.current?.disconnect();
        socketRef.current = null;

        setToken("");
        setUser(null);
        setConnected(false);
        setMessages([]);
        setLogs([]);
        setError("");
    }

    useEffect(() => {
        return () => {
            socketRef.current?.disconnect();
        };
    }, []);

    return (
        <div className="session19">
            <h1>Session 19: Delivery Guarantees</h1>

            {!user ? (
                <form className="s19-panel" onSubmit={handleLogin}>
                    <h2>Login</h2>

                    <label>Username</label>
                    <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <button type="submit">Login</button>
                </form>
            ) : (
                <>
                    <section className="s19-panel">
                        <h2>Connection</h2>

                        <p>Logged in as: {user.username}</p>
                        <p>Status: {connected ? "Connected" : "Disconnected"}</p>

                        <button
                            onClick={connectSocket}
                            disabled={connected}
                        >
                            Connect
                        </button>

                        <button onClick={logout}>
                            Logout
                        </button>
                    </section>

                    <section className="s19-panel">
                        <h2>Send reliable message</h2>

                        <form onSubmit={sendMessage}>
                            <label>Recipient</label>

                            <select
                                value={recipientId}
                                onChange={(e) => setRecipientId(e.target.value)}
                            >
                                <option value="user-101">Student</option>
                                <option value="admin-101">Admin</option>
                            </select>

                            <label>Message</label>

                            <input
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Enter message..."
                            />

                            <label className="s19-checkbox">
                                <input
                                    type="checkbox"
                                    checked={simulateAckLoss}
                                    onChange={(e) =>
                                        setSimulateAckLoss(e.target.checked)
                                    }
                                />
                                Simulate first ACK loss
                            </label>

                            <button
                                type="submit"
                                disabled={!connected || sending}
                            >
                                {sending ? "Sending..." : "Send with retry"}
                            </button>
                        </form>

                        <p className="s19-hint">
                            The client retries up to three times, using
                            the same message ID.
                        </p>
                    </section>

                    <section className="s19-panel">
                        <h2>Messages</h2>

                        {messages.length === 0 ? (
                            <p>No messages yet.</p>
                        ) : (
                            messages.map((item, index) => (
                                <div
                                    className="s19-message"
                                    key={`${item.messageId}-${item.direction}-${index}`}
                                >
                                    <strong>
                                        {item.direction === "sent"
                                            ? "You"
                                            : item.from.username}
                                    </strong>

                                    <p>{item.message}</p>

                                    <small>
                                        ID: {item.messageId}
                                    </small>
                                </div>
                            ))
                        )}
                    </section>

                    <section className="s19-panel">
                        <h2>Delivery logs</h2>

                        {logs.map((log, index) => (
                            <p className="s19-log" key={index}>
                                {log}
                            </p>
                        ))}
                    </section>
                </>
            )}

            {error && <p className="s19-error">{error}</p>}
        </div>
    );
}

export default Session19;
