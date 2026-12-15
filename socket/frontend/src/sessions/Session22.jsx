
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session22.css";

function Session22() {
    const socketRef = useRef(null);

    const [username, setUsername] = useState("student");
    const [password, setPassword] = useState("student123");
    const [user, setUser] = useState(null);
    const [token, setToken] = useState("");

    const [status, setStatus] = useState("Disconnected");
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [logs, setLogs] = useState([]);

    const addLog = (message) => {
        setLogs((previous) => [
            `${new Date().toLocaleTimeString()} - ${message}`,
            ...previous
        ]);
    };

    useEffect(() => {
        if (!token) return;

        const socket = io("http://localhost:3000/presence", {
            auth: { token }
        });

        socketRef.current = socket;

        socket.on("connect", () => {
            setStatus("Connected");
            addLog("Connected to presence namespace");
        });

        socket.on("disconnect", () => {
            setStatus("Disconnected");
            addLog("Disconnected from presence namespace");
        });

        socket.on("connect_error", (error) => {
            setStatus("Connection error");
            addLog(error.message);
        });

        socket.on("presence:state", (users) => {
            setOnlineUsers(users);
            addLog("Received current presence state");
        });

        socket.on("presence:changed", (data) => {
            addLog(`${data.username} is now ${data.status}`);

            setOnlineUsers((previous) => {
                const existing = previous.filter(
                    (item) => item.userId !== data.userId
                );

                if (data.status === "online") {
                    return [
                        ...existing,
                        {
                            userId: data.userId,
                            username: data.username,
                            status: "online"
                        }
                    ];
                }

                return existing;
            });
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
            addLog("Login successful");
        } catch (error) {
            addLog("Unable to connect to backend");
        }
    };

    const requestPresence = () => {
        socketRef.current?.emit("presence:request");
    };

    const logout = () => {
        socketRef.current?.disconnect();
        socketRef.current = null;

        setToken("");
        setUser(null);
        setOnlineUsers([]);
        setStatus("Disconnected");

        addLog("Logged out");
    };

    return (
        <div className="session22">
            <h1>Session 22 - Presence System</h1>

            {!user ? (
                <div className="s22-login">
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
                    <div className="s22-status">
                        <p>Logged in as: {user.username}</p>
                        <p>Connection: {status}</p>

                        <button onClick={requestPresence}>
                            Refresh Presence
                        </button>

                        <button onClick={logout}>Logout</button>
                    </div>

                    <div className="s22-users">
                        <div className="s22-heading">
                            <h2>Online Users</h2>
                            <span>{onlineUsers.length} online</span>
                        </div>

                        {onlineUsers.length === 0 ? (
                            <p>No users online</p>
                        ) : (
                            onlineUsers.map((item) => (
                                <div
                                    className="s22-user"
                                    key={item.userId}
                                >
                                    <div className="s22-avatar">
                                        {item.username[0].toUpperCase()}
                                    </div>

                                    <div className="s22-user-info">
                                        <strong>{item.username}</strong>
                                        <small>{item.userId}</small>
                                    </div>

                                    <span className="s22-online-dot"></span>
                                    <span className="s22-online-text">
                                        Online
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </>
            )}

            <div className="s22-logs">
                <h2>Activity Logs</h2>

                {logs.map((log, index) => (
                    <p key={index}>{log}</p>
                ))}
            </div>
        </div>
    );
}

export default Session22;
