
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session15.css";

const SERVER_URL = "http://localhost:3000";

function Session15() {
    const socketRef = useRef(null);

    const [username, setUsername] = useState("student");
    const [password, setPassword] = useState("student123");
    const [token, setToken] = useState("");
    const [user, setUser] = useState(null);
    const [status, setStatus] = useState("Not logged in");
    const [result, setResult] = useState("");
    const [logs, setLogs] = useState([]);

    const addLog = (message) => {
        setLogs((previous) => [
            `${new Date().toLocaleTimeString()} - ${message}`,
            ...previous
        ]);
    };

    // Step 1: Login through the Express API
    const login = async () => {
        try {
            setResult("");
            setStatus("Logging in...");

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
                addLog(data.message);
                return;
            }

            setToken(data.token);
            setUser(data.user);
            setStatus("Login successful");

            addLog("JWT received successfully");
        } catch (error) {
            setStatus("Login failed");
            setResult("Cannot connect to backend");
            addLog(error.message);
        }
    };

    // Step 2: Connect to the JWT-protected namespace
    const connectSocket = () => {
        if (!token) {
            setResult("Please login first.");
            return;
        }

        if (socketRef.current) {
            socketRef.current.disconnect();
            socketRef.current = null;
        }

        setStatus("Connecting to Socket.IO...");

        const socket = io(`${SERVER_URL}/jwt`, {
            autoConnect: false,
            auth: {
                token
            }
        });

        socketRef.current = socket;

        socket.on("connect", () => {
            setStatus("Socket connected");
            addLog("JWT authentication accepted");
        });

        socket.on("connect_error", (error) => {
            setStatus("Socket connection rejected");
            setResult(error.message);
            addLog(`Connection error: ${error.message}`);

            if (error.data?.code) {
                addLog(`Error code: ${error.data.code}`);
            }
        });

        socket.on("jwt:welcome", (data) => {
            addLog(data.message);
        });

        socket.on("disconnect", (reason) => {
            setStatus("Socket disconnected");
            addLog(`Disconnected: ${reason}`);
        });

        socket.connect();
    };

    // Step 3: Send an authenticated event
    const performAction = (eventName) => {
        if (!socketRef.current?.connected) {
            setResult("Connect to Socket.IO first.");
            return;
        }

        socketRef.current.emit(eventName, (response) => {
            setResult(response.message);
            addLog(response.message);
        });
    };

    const logout = () => {
        socketRef.current?.disconnect();
        socketRef.current = null;

        setToken("");
        setUser(null);
        setPassword("");
        setStatus("Logged out");
        setResult("");

        addLog("Logged out");
    };

    useEffect(() => {
        return () => {
            socketRef.current?.disconnect();
        };
    }, []);

    return (
        <div className="session15">
            <div className="session15-card">
                <h1>JWT Authentication</h1>

                <p className="session15-description">
                    Login, generate a JWT and connect to a protected
                    Socket.IO namespace.
                </p>

                <div className="session15-field">
                    <label>Username</label>
                    <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter username"
                    />
                </div>

                <div className="session15-field">
                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                    />
                </div>

                <div className="session15-hint">
                    Student: student / student123
                    <br />
                    Admin: admin / admin123
                </div>

                <div className="session15-buttons">
                    <button onClick={login}>
                        Login and Generate JWT
                    </button>

                    <button
                        onClick={connectSocket}
                        disabled={!token}
                    >
                        Connect Socket
                    </button>

                    <button
                        className="session15-logout"
                        onClick={logout}
                    >
                        Logout
                    </button>
                </div>

                <div className="session15-info">
                    <p><strong>Status:</strong> {status}</p>

                    {user && (
                        <>
                            <p><strong>User:</strong> {user.username}</p>
                            <p><strong>Role:</strong> {user.role}</p>
                        </>
                    )}

                    <p>
                        <strong>JWT:</strong>{" "}
                        {token ? "Generated" : "Not generated"}
                    </p>
                </div>

                <div className="session15-actions">
                    <h3>Protected Socket Actions</h3>

                    <button
                        onClick={() =>
                            performAction("jwt:student-action")
                        }
                    >
                        Normal Authenticated Action
                    </button>

                    <button
                        onClick={() =>
                            performAction("jwt:admin-action")
                        }
                    >
                        Admin-Only Action
                    </button>
                </div>

                {result && (
                    <div className="session15-result">
                        {result}
                    </div>
                )}

                <div className="session15-logs">
                    <h3>Activity Logs</h3>

                    {logs.length === 0 ? (
                        <p>No activity yet.</p>
                    ) : (
                        logs.map((log, index) => (
                            <p key={index}>{log}</p>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default Session15;
