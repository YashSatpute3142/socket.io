
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session20.css";

function Session20() {
    const socketRef = useRef(null);

    const [username, setUsername] = useState("student");
    const [password, setPassword] = useState("student123");

    const [user, setUser] = useState(null);
    const [token, setToken] = useState("");

    const [title, setTitle] = useState("");
    const [tasks, setTasks] = useState([]);

    const [connected, setConnected] = useState(false);
    const [error, setError] = useState("");
    const [logs, setLogs] = useState([]);

    function addLog(message) {
        setLogs((previous) => [
            `${new Date().toLocaleTimeString()} - ${message}`,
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
            setTasks([]);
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

        const socket = io("http://localhost:3000/architecture", {
            auth: { token }
        });

        socketRef.current = socket;

        socket.on("connect", () => {
            setConnected(true);
            addLog("Connected to architecture namespace");
            loadTasks(socket);
        });

        socket.on("disconnect", (reason) => {
            setConnected(false);
            addLog(`Disconnected: ${reason}`);
        });

        socket.on("connect_error", (err) => {
            addLog(`Connection error: ${err.message}`);
        });

        socket.on("architecture:welcome", (data) => {
            addLog(data.message);
        });
    }

    function loadTasks(socket = socketRef.current) {
        if (!socket?.connected) return;

        socket.timeout(5000).emit(
            "task:list",
            (timeoutError, response) => {
                if (timeoutError) {
                    setError("Task retrieval timed out");
                    return;
                }

                if (!response?.success) {
                    setError(response?.message || "Could not load tasks");
                    return;
                }

                setTasks(response.tasks);
                addLog("Tasks loaded successfully");
            }
        );
    }

    function createTask(event) {
        event.preventDefault();

        const socket = socketRef.current;

        if (!socket?.connected) {
            setError("Connect to the server first");
            return;
        }

        socket.timeout(5000).emit(
            "task:create",
            { title },
            (timeoutError, response) => {
                if (timeoutError) {
                    setError("Task creation timed out");
                    return;
                }

                if (!response?.success) {
                    setError(response?.message || "Task creation failed");
                    return;
                }

                setTasks((previous) => [
                    response.task,
                    ...previous
                ]);

                setTitle("");
                setError("");
                addLog(response.message);
            }
        );
    }

    function logout() {
        socketRef.current?.disconnect();
        socketRef.current = null;

        setUser(null);
        setToken("");
        setConnected(false);
        setTasks([]);
        setLogs([]);
        setError("");
    }

    useEffect(() => {
        return () => {
            socketRef.current?.disconnect();
        };
    }, []);

    return (
        <div className="session20">
            <h1>Session 20: Socket.IO Architecture</h1>

            {!user ? (
                <form className="s20-panel" onSubmit={handleLogin}>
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
                    <section className="s20-panel">
                        <h2>Connection</h2>

                        <p>Logged in as: {user.username}</p>

                        <p>
                            Status: {connected ? "Connected" : "Disconnected"}
                        </p>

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

                    <section className="s20-panel">
                        <h2>Create Task</h2>

                        <form onSubmit={createTask}>
                            <input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter task title..."
                            />

                            <button type="submit" disabled={!connected}>
                                Create Task
                            </button>
                        </form>

                        <button
                            onClick={() => loadTasks()}
                            disabled={!connected}
                        >
                            Refresh Tasks
                        </button>
                    </section>

                    <section className="s20-panel">
                        <h2>Your Tasks ({tasks.length})</h2>

                        {tasks.length === 0 ? (
                            <p>No tasks created yet.</p>
                        ) : (
                            tasks.map((task) => (
                                <div className="s20-task" key={task.id}>
                                    <strong>{task.title}</strong>
                                    <small>
                                        {new Date(
                                            task.createdAt
                                        ).toLocaleString()}
                                    </small>
                                </div>
                            ))
                        )}
                    </section>

                    <section className="s20-panel">
                        <h2>Architecture Logs</h2>

                        {logs.map((log, index) => (
                            <p className="s20-log" key={index}>
                                {log}
                            </p>
                        ))}
                    </section>
                </>
            )}

            {error && <p className="s20-error">{error}</p>}
        </div>
    );
}

export default Session20;
