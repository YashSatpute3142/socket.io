
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session21.css";

function Session21() {
    const socketRef = useRef(null);

    const [username, setUsername] = useState("student");
    const [password, setPassword] = useState("student123");
    const [user, setUser] = useState(null);
    const [token, setToken] = useState("");
    const [socketStatus, setSocketStatus] = useState("Disconnected");

    const [recipientId, setRecipientId] = useState("admin-101");
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [logs, setLogs] = useState([]);

    const addLog = (text) => {
        setLogs((previous) => [
            `${new Date().toLocaleTimeString()} - ${text}`,
            ...previous
        ]);
    };

    useEffect(() => {
        if (!token) return;

        const socket = io("http://localhost:3000/database-chat", {
            auth: { token }
        });

        socketRef.current = socket;

        socket.on("connect", () => {
            setSocketStatus("Connected");
            addLog("Connected to database chat");
        });

        socket.on("disconnect", () => {
            setSocketStatus("Disconnected");
            addLog("Disconnected from database chat");
        });

        socket.on("connect_error", (error) => {
            setSocketStatus("Connection error");
            addLog(error.message);
        });

        socket.on("db-chat:welcome", (data) => {
            addLog(data.message);
        });

        socket.on("db-message:receive", (data) => {
            setMessages((previous) => [...previous, data]);
            addLog(`New message from ${data.senderUsername}`);
        });

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, [token]);

    const login = async () => {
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
                addLog(data.message || "Login failed");
                return;
            }

            setUser(data.user);
            setToken(data.token);
            setMessages([]);
            addLog("Login successful");
        } catch (error) {
            addLog("Unable to connect to backend");
        }
    };

    const loadHistory = () => {
        const socket = socketRef.current;

        if (!socket?.connected) return;

        socket.timeout(5000).emit(
            "db-message:history",
            { recipientId },
            (error, response) => {
                if (error) {
                    addLog("History request timed out");
                    return;
                }

                if (!response?.success) {
                    addLog(response?.message || "Unable to load history");
                    return;
                }

                setMessages(response.messages);
                addLog(`Loaded ${response.messages.length} saved messages`);
            }
        );
    };

    const sendMessage = () => {
        const socket = socketRef.current;

        if (!socket?.connected || !message.trim()) return;

        socket.timeout(5000).emit(
            "db-message:send",
            {
                recipientId,
                message
            },
            (error, response) => {
                if (error) {
                    addLog("Message acknowledgement timed out");
                    return;
                }

                if (!response?.success) {
                    addLog(response?.message || "Message failed");
                    return;
                }

                setMessages((previous) => [...previous, response.data]);
                setMessage("");
                addLog("Message saved successfully in MongoDB");
            }
        );
    };

    const logout = () => {
        socketRef.current?.disconnect();
        socketRef.current = null;
        setToken("");
        setUser(null);
        setMessages([]);
        setSocketStatus("Disconnected");
        addLog("Logged out");
    };

    return (
        <div className="session21">
            <h1>Session 21 - MongoDB Chat</h1>

            {!user ? (
                <div className="s21-login">
                    <h2>Login</h2>

                    <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Username"
                    />

                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                    />

                    <button onClick={login}>Login</button>
                </div>
            ) : (
                <>
                    <div className="s21-status">
                        <p>User: {user.username}</p>
                        <p>Socket: {socketStatus}</p>
                        <button onClick={logout}>Logout</button>
                    </div>

                    <div className="s21-chat">
                        <h2>Conversation</h2>

                        <label>Send message to:</label>

                        <select
                            value={recipientId}
                            onChange={(e) => {
                                setRecipientId(e.target.value);
                                setMessages([]);
                            }}
                        >
                            {user.id !== "user-101" && (
                                <option value="user-101">student</option>
                            )}

                            {user.id !== "admin-101" && (
                                <option value="admin-101">admin</option>
                            )}
                        </select>

                        <button onClick={loadHistory}>
                            Load Previous Messages
                        </button>

                        <div className="s21-messages">
                            {messages.map((item, index) => (
                                <div
                                    className="s21-message"
                                    key={item._id || item.messageId || index}
                                >
                                    <strong>{item.senderUsername}</strong>
                                    <p>{item.message}</p>
                                    <small>
                                        {new Date(item.createdAt).toLocaleString()}
                                    </small>
                                </div>
                            ))}
                        </div>

                        <div className="s21-send">
                            <input
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") sendMessage();
                                }}
                                placeholder="Write a message..."
                            />

                            <button onClick={sendMessage}>Send</button>
                        </div>
                    </div>
                </>
            )}

            <div className="s21-logs">
                <h2>Activity Logs</h2>

                {logs.map((log, index) => (
                    <p key={index}>{log}</p>
                ))}
            </div>
        </div>
    );
}

export default Session21;
