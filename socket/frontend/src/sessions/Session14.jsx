
import { useRef, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session14.css";

const SERVER_URL = "http://localhost:3000";

function Session14() {
    const socketRef = useRef(null);

    const [token, setToken] = useState("student-demo-token");
    const [status, setStatus] = useState("Disconnected");
    const [user, setUser] = useState(null);
    const [result, setResult] = useState("");
    const [logs, setLogs] = useState([]);

    const addLog = (message) => {
        setLogs((previous) => [
            `${new Date().toLocaleTimeString()} - ${message}`,
            ...previous
        ]);
    };

    const connectSocket = () => {
        if (socketRef.current) {
            socketRef.current.disconnect();
            socketRef.current = null;
        }

        setUser(null);
        setResult("");
        setStatus("Connecting...");

        const socket = io(`${SERVER_URL}/protected`, {
            autoConnect: false,
            auth: {
                token: token.trim()
            }
        });

        socketRef.current = socket;

        socket.on("connect", () => {
            setStatus("Connected");
            addLog("Connected successfully");
        });

        socket.on("connect_error", (error) => {
            setStatus("Connection rejected");
            setUser(null);

            addLog(`Connection error: ${error.message}`);

            if (error.data?.code) {
                addLog(`Error code: ${error.data.code}`);
            }
        });

        socket.on("access:welcome", (data) => {
            setUser(data.user);
            addLog(data.message);
        });

        socket.on("disconnect", (reason) => {
            setStatus("Disconnected");
            setUser(null);
            addLog(`Disconnected: ${reason}`);
        });

        socket.connect();
    };

    const disconnectSocket = () => {
        if (socketRef.current) {
            socketRef.current.disconnect();
            socketRef.current = null;
        }

        setStatus("Disconnected");
        setUser(null);
        addLog("Disconnected manually");
    };

    const performAction = (eventName) => {
        if (!socketRef.current?.connected) {
            setResult("Please connect first.");
            return;
        }

        socketRef.current.emit(eventName, (response) => {
            setResult(response.message);
            addLog(response.message);
        });
    };

    return (
        <div className="session14">
            <div className="session14-card">
                <h1>Protected Namespace Access</h1>

                <p className="session14-description">
                    Learn how Socket.IO middleware protects connections.
                </p>

                <div className="session14-field">
                    <label>Authentication Token</label>

                    <input
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        placeholder="Enter demo token"
                    />
                </div>

                <div className="session14-hint">
                    Student: student-demo-token
                    <br />
                    Admin: admin-demo-token
                </div>

                <div className="session14-buttons">
                    <button onClick={connectSocket}>
                        Connect
                    </button>

                    <button
                        className="disconnect-btn"
                        onClick={disconnectSocket}
                    >
                        Disconnect
                    </button>
                </div>

                <div className="session14-info">
                    <p>
                        <strong>Status:</strong> {status}
                    </p>

                    {user && (
                        <>
                            <p>
                                <strong>Username:</strong> {user.username}
                            </p>

                            <p>
                                <strong>Role:</strong> {user.role}
                            </p>
                        </>
                    )}
                </div>

                <div className="session14-actions">
                    <h3>Protected Actions</h3>

                    <button
                        onClick={() =>
                            performAction("access:student-action")
                        }
                    >
                        Normal Protected Action
                    </button>

                    <button
                        onClick={() =>
                            performAction("access:request-admin")
                        }
                    >
                        Request Admin Action
                    </button>
                </div>

                {result && (
                    <div className="session14-result">
                        {result}
                    </div>
                )}

                <div className="session14-logs">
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

export default Session14;
