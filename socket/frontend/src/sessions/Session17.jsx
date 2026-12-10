
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session17.css";

function Session17() {
    const socketRef = useRef(null);

    const [username, setUsername] = useState("student");
    const [password, setPassword] = useState("student123");
    const [token, setToken] = useState("");
    const [user, setUser] = useState(null);

    const [recipientId, setRecipientId] = useState("admin-101");
    const [message, setMessage] = useState("");

    const [connected, setConnected] = useState(false);
    const [recovered, setRecovered] = useState(null);

    const [messages, setMessages] = useState([]);
    const [logs, setLogs] = useState([]);
    const [error, setError] = useState("");

    function addLog(text) {
        setLogs((previous) => [
            `${new Date().toLocaleTimeString()} - ${text}`,
            ...previous
        ]);
    }

    // Login using the existing Session 15 API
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

            addLog(`Logged in as ${data.user.username}`);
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

        const socket = io("http://localhost:3000/recovery", {
            auth: { token },
            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000
        });

        socketRef.current = socket;

        socket.on("connect", () => {
            setConnected(true);
            setRecovered(socket.recovered);

            addLog(
                socket.recovered
                    ? "Connection recovered successfully"
                    : "Connected without session recovery"
            );
        });

        socket.on("disconnect", (reason) => {
            setConnected(false);
            addLog(`Disconnected: ${reason}`);
        });

        socket.on("connect_error", (err) => {
            addLog(`Connection error: ${err.message}`);
        });

        socket.io.on("reconnect_attempt", (attempt) => {
            addLog(`Reconnection attempt: ${attempt}`);
        });

        socket.io.on("reconnect", (attempt) => {
            addLog(`Reconnected after ${attempt} attempt(s)`);
        });

        socket.io.on("reconnect_error", (err) => {
            addLog(`Reconnection error: ${err.message}`);
        });

        socket.io.on("reconnect_failed", () => {
            addLog("All reconnection attempts failed");
        });

        socket.on("recovery:welcome", (data) => {
            addLog(data.message);
        });

        socket.on("recovery:message", (data) => {
            setMessages((previous) => [
                ...previous,
                {
                    ...data,
                    direction: "received"
                }
            ]);

            addLog(`Message received from ${data.from.username}`);
        });
    }

    function disconnectSocket() {
        if (socketRef.current) {
            socketRef.current.disconnect();
            setConnected(false);
            addLog("Manual disconnect");
        }
    }

    function sendMessage(event) {
        event.preventDefault();

        if (!socketRef.current?.connected) {
            setError("Connect to the server first");
            return;
        }

        if (!message.trim()) {
            setError("Enter a message");
            return;
        }

        socketRef.current.emit(
            "recovery:send",
            {
                recipientId,
                message
            },
            (response) => {
                if (!response.success) {
                    setError(response.message);
                    return;
                }

                setMessages((previous) => [
                    ...previous,
                    {
                        messageId: `${Date.now()}-sent`,
                        from: user,
                        message: message.trim(),
                        direction: "sent",
                        timestamp: new Date().toISOString()
                    }
                ]);

                addLog(response.message);
                setMessage("");
                setError("");
            }
        );
    }

    function logout() {
        socketRef.current?.disconnect();
        socketRef.current = null;

        setToken("");
        setUser(null);
        setConnected(false);
        setRecovered(null);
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
        <div className="session17">
            <h1>Session 17: Connection Recovery</h1>

            {!user ? (
                <form className="s17-panel" onSubmit={handleLogin}>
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
                    <section className="s17-panel">
                        <h2>Account</h2>
                        <p>
                            Logged in as: <strong>{user.username}</strong>
                        </p>

                        <p>
                            Connection:{" "}
                            <strong>
                                {connected ? "Connected" : "Disconnected"}
                            </strong>
                        </p>

                        <p>
                            Recovery:{" "}
                            <strong>
                                {recovered === null
                                    ? "Not tested yet"
                                    : recovered
                                        ? "Recovered"
                                        : "New connection"}
                            </strong>
                        </p>

                        <button onClick={connectSocket} disabled={connected}>
                            Connect
                        </button>

                        <button onClick={disconnectSocket}>
                            Disconnect
                        </button>

                        <button onClick={logout}>
                            Logout
                        </button>
                    </section>

                    <section className="s17-panel">
                        <h2>Send a message</h2>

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

                            <button type="submit" disabled={!connected}>
                                Send Message
                            </button>
                        </form>
                    </section>

                    <section className="s17-panel">
                        <h2>Messages</h2>

                        {messages.length === 0 ? (
                            <p>No messages yet.</p>
                        ) : (
                            messages.map((item) => (
                                <div
                                    className="s17-message"
                                    key={item.messageId}
                                >
                                    <strong>
                                        {item.direction === "sent"
                                            ? "You"
                                            : item.from.username}
                                    </strong>

                                    <p>{item.message}</p>

                                    <small>
                                        {new Date(
                                            item.timestamp
                                        ).toLocaleTimeString()}
                                    </small>
                                </div>
                            ))
                        )}
                    </section>

                    <section className="s17-panel">
                        <h2>Connection Logs</h2>

                        {logs.map((log, index) => (
                            <p className="s17-log" key={index}>
                                {log}
                            </p>
                        ))}
                    </section>
                </>
            )}

            {error && <p className="s17-error">{error}</p>}
        </div>
    );
}

export default Session17;
