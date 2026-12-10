
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session16.css";

const SERVER_URL = "http://localhost:3000";

function Session16() {
    const socketRef = useRef(null);

    const [username, setUsername] = useState("student");
    const [password, setPassword] = useState("student123");
    const [token, setToken] = useState("");
    const [user, setUser] = useState(null);

    const [recipientId, setRecipientId] = useState("admin-101");
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);

    const [status, setStatus] = useState("Not logged in");
    const [result, setResult] = useState("");

    const login = async () => {
        try {
            setResult("");

            const response = await fetch(`${SERVER_URL}/api/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                setStatus("Login failed");
                setResult(data.message);
                return;
            }

            setToken(data.token);
            setUser(data.user);
            setMessages([]);
            setStatus("Login successful");
            setResult("JWT generated successfully");
        } catch (error) {
            setStatus("Login failed");
            setResult("Cannot connect to backend");
        }
    };

    const connectSocket = () => {
        if (!token) {
            setResult("Please login first");
            return;
        }

        socketRef.current?.disconnect();

        const socket = io(`${SERVER_URL}/private-chat`, {
            autoConnect: false,
            auth: { token }
        });

        socketRef.current = socket;

        socket.on("connect", () => {
            setStatus("Connected to private chat");
            setResult("");
        });

        socket.on("connect_error", (error) => {
            setStatus("Connection rejected");
            setResult(error.message);
        });

        socket.on("private:welcome", (data) => {
            setResult(data.message);
        });

        socket.on("private:receive", (data) => {
            setMessages((previous) => [
                ...previous,
                {
                    ...data,
                    direction: "incoming"
                }
            ]);
        });

        socket.on("disconnect", () => {
            setStatus("Disconnected");
        });

        socket.connect();
    };

    const sendMessage = () => {
        if (!socketRef.current?.connected) {
            setResult("Connect to private chat first");
            return;
        }

        if (!message.trim()) {
            setResult("Enter a message first");
            return;
        }

        socketRef.current.emit(
            "private:send",
            {
                recipientId,
                message
            },
            (response) => {
                setResult(response.message);

                if (response.success) {
                    setMessages((previous) => [
                        ...previous,
                        {
                            ...response.data,
                            direction: "outgoing"
                        }
                    ]);

                    setMessage("");
                }
            }
        );
    };

    const logout = () => {
        socketRef.current?.disconnect();
        socketRef.current = null;

        setToken("");
        setUser(null);
        setMessages([]);
        setStatus("Logged out");
        setResult("");
    };

    useEffect(() => {
        return () => {
            socketRef.current?.disconnect();
        };
    }, []);

    return (
        <div className="session16">
            <div className="session16-card">
                <h1>Private Messaging</h1>

                <p className="session16-subtitle">
                    One-to-one messaging using authenticated
                    Socket.IO rooms.
                </p>

                {!user && (
                    <div className="session16-login">
                        <h3>Login</h3>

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

                        <button onClick={login}>
                            Login
                        </button>
                    </div>
                )}

                {user && (
                    <>
                        <div className="session16-user">
                            <p>
                                <strong>Logged in:</strong> {user.username}
                            </p>
                            <p>
                                <strong>User ID:</strong> {user.id}
                            </p>
                            <p>
                                <strong>Status:</strong> {status}
                            </p>
                        </div>

                        <div className="session16-buttons">
                            <button onClick={connectSocket}>
                                Connect Private Chat
                            </button>

                            <button
                                className="session16-logout"
                                onClick={logout}
                            >
                                Logout
                            </button>
                        </div>

                        <div className="session16-chat">
                            <h3>Send Private Message</h3>

                            <label>Recipient User ID</label>
                            <select
                                value={recipientId}
                                onChange={(e) =>
                                    setRecipientId(e.target.value)
                                }
                            >
                                {user.id !== "user-101" && (
                                    <option value="user-101">
                                        Student (user-101)
                                    </option>
                                )}

                                {user.id !== "admin-101" && (
                                    <option value="admin-101">
                                        Admin (admin-101)
                                    </option>
                                )}
                            </select>

                            <label>Message</label>
                            <textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Write a private message..."
                                rows={3}
                            />

                            <button onClick={sendMessage}>
                                Send Message
                            </button>
                        </div>

                        <div className="session16-messages">
                            <h3>Messages</h3>

                            {messages.length === 0 ? (
                                <p>No messages yet.</p>
                            ) : (
                                messages.map((item) => (
                                    <div
                                        key={item.messageId}
                                        className={`session16-message ${item.direction}`}
                                    >
                                        <strong>
                                            {item.from.username}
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
                        </div>
                    </>
                )}

                {result && (
                    <div className="session16-result">
                        {result}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Session16;
