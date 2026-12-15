
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session23.css";

function Session23() {
    const socketRef = useRef(null);
    const typingTimer = useRef(null);

    const [username, setUsername] = useState("student");
    const [password, setPassword] = useState("student123");
    const [user, setUser] = useState(null);
    const [token, setToken] = useState("");

    const [recipientId, setRecipientId] = useState("admin-101");
    const recipientIdRef = useRef(recipientId);

    useEffect(() => {
        recipientIdRef.current = recipientId;
    }, [recipientId]);

    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [typingUser, setTypingUser] = useState("");
    const [status, setStatus] = useState("Disconnected");
    const [logs, setLogs] = useState([]);

    const addLog = (text) => {
        setLogs((previous) => [
            `${new Date().toLocaleTimeString()} - ${text}`,
            ...previous
        ]);
    };

    const loadHistory = (socket, targetId) => {
        socket.timeout(5000).emit(
            "chat:history",
            { recipientId: targetId },
            (error, response) => {
                if (error || !response?.success) {
                    addLog("Unable to load conversation history");
                    return;
                }

                setMessages(response.messages);
                addLog(`Loaded ${response.messages.length} messages`);
            }
        );
    };

    useEffect(() => {
        if (!token) return;

        const socket = io("http://localhost:3000/receipts", {
            auth: { token }
        });

        socketRef.current = socket;

        socket.on("connect", () => {
            setStatus("Connected");
            addLog("Connected to receipts namespace");
            loadHistory(socket, recipientIdRef.current);
        });

        socket.on("disconnect", () => {
            setStatus("Disconnected");
            setTypingUser("");
            addLog("Disconnected");
        });

        socket.on("connect_error", (error) => {
            setStatus("Connection error");
            addLog(error.message);
        });

        socket.on("chat:welcome", (data) => {
            addLog(data.message);
        });

        socket.on("message:new", (data) => {
            setMessages((previous) => {
                const alreadyExists = previous.some(
                    (item) => String(item._id) === String(data._id)
                );

                if (alreadyExists) return previous;

                return [...previous, data];
            });

            socket.emit("message:delivered", {
                messageId: data._id
            });

            addLog(`Message received from ${data.senderUsername}`);
        });

        socket.on("typing:status", (data) => {
            if (data.userId !== recipientIdRef.current) return;

            setTypingUser(data.isTyping ? data.username : "");
        });

        socket.on("receipt:delivered", (data) => {
            setMessages((previous) =>
                previous.map((item) =>
                    String(item._id) === String(data.messageId)
                        ? { ...item, deliveredAt: data.deliveredAt }
                        : item
                )
            );

            addLog("Message delivered");
        });

        socket.on("receipt:read", (data) => {
            setMessages((previous) =>
                previous.map((item) =>
                    String(item._id) === String(data.messageId)
                        ? { ...item, readAt: data.readAt }
                        : item
                )
            );

            addLog("Message read");
        });

        return () => {
            clearTimeout(typingTimer.current);
            socket.disconnect();
            socketRef.current = null;
        };
    }, [token]);

    useEffect(() => {
        setTypingUser("");
        setMessages([]);

        const socket = socketRef.current;

        if (socket?.connected) {
            loadHistory(socket, recipientId);
        }
    }, [recipientId]);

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
            setRecipientId(
                data.user.id === "user-101"
                    ? "admin-101"
                    : "user-101"
            );
            setToken(data.token);
            addLog("Login successful");
        } catch (error) {
            addLog("Unable to connect to backend");
        }
    };

    const handleTyping = (value) => {
        setMessage(value);

        const socket = socketRef.current;

        if (!socket?.connected) return;

        if (value.trim()) {
            socket.emit("typing:start", { recipientId });

            clearTimeout(typingTimer.current);

            typingTimer.current = setTimeout(() => {
                socket.emit("typing:stop", { recipientId });
            }, 1200);
        } else {
            clearTimeout(typingTimer.current);
            socket.emit("typing:stop", { recipientId });
        }
    };

    const sendMessage = () => {
        const socket = socketRef.current;

        if (!socket?.connected || !message.trim()) return;

        clearTimeout(typingTimer.current);
        socket.emit("typing:stop", { recipientId });

        socket.timeout(5000).emit(
            "chat:send",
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

                setMessages((previous) => {
                    const alreadyExists = previous.some(
                        (item) =>
                            String(item._id) === String(response.data._id)
                    );

                    if (alreadyExists) return previous;

                    return [...previous, response.data];
                });

                setMessage("");
                addLog("Message saved successfully");
            }
        );
    };

    const markConversationRead = () => {
        const socket = socketRef.current;

        if (!socket?.connected) return;

        const unreadMessages = messages.filter(
            (item) =>
                item.senderId === recipientId &&
                item.recipientId === user.id &&
                !item.readAt
        );

        unreadMessages.forEach((item) => {
            socket.emit("message:read", {
                messageId: item._id
            });
        });

        addLog(`Marked ${unreadMessages.length} messages as read`);
    };

    const logout = () => {
        clearTimeout(typingTimer.current);
        socketRef.current?.disconnect();
        socketRef.current = null;

        setToken("");
        setUser(null);
        setMessages([]);
        setTypingUser("");
        setStatus("Disconnected");

        addLog("Logged out");
    };

    return (
        <div className="session23">
            <h1>Session 23 - Advanced Chat</h1>

            {!user ? (
                <div className="s23-login">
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
                    <div className="s23-status">
                        <p>User: {user.username}</p>
                        <p>Connection: {status}</p>
                        <button onClick={logout}>Logout</button>
                    </div>

                    <div className="s23-chat">
                        <h2>Conversation</h2>

                        <select
                            value={recipientId}
                            onChange={(e) => setRecipientId(e.target.value)}
                        >
                            {user.id !== "user-101" && (
                                <option value="user-101">student</option>
                            )}

                            {user.id !== "admin-101" && (
                                <option value="admin-101">admin</option>
                            )}
                        </select>

                        <div className="s23-messages">
                            {messages.map((item) => {
                                const isMine = item.senderId === user.id;

                                let receipt = "Sent";

                                if (item.readAt) {
                                    receipt = "✓✓ Read";
                                } else if (item.deliveredAt) {
                                    receipt = "✓✓ Delivered";
                                } else if (isMine) {
                                    receipt = "✓ Sent";
                                }

                                return (
                                    <div
                                        key={item._id}
                                        className={`s23-message ${isMine ? "mine" : "theirs"}`}
                                    >
                                        <strong>{item.senderUsername}</strong>
                                        <p>{item.message}</p>

                                        <small>
                                            {new Date(item.createdAt).toLocaleTimeString()}
                                            {isMine && ` · ${receipt}`}
                                        </small>
                                    </div>
                                );
                            })}
                        </div>

                        {typingUser && (
                            <p className="s23-typing">
                                {typingUser} is typing...
                            </p>
                        )}

                        <div className="s23-actions">
                            <button onClick={markConversationRead}>
                                Mark Messages as Read
                            </button>
                        </div>

                        <div className="s23-send">
                            <input
                                value={message}
                                onChange={(e) => handleTyping(e.target.value)}
                                onBlur={() => {
                                    clearTimeout(typingTimer.current);
                                    socketRef.current?.emit("typing:stop", {
                                        recipientId
                                    });
                                }}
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

            <div className="s23-logs">
                <h2>Activity Logs</h2>

                {logs.map((log, index) => (
                    <p key={index}>{log}</p>
                ))}
            </div>
        </div>
    );
}

export default Session23;
