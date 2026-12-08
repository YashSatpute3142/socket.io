
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session13.css";

const SERVER_URL = "http://localhost:3000";
const ACK_TIMEOUT = 4000;

function Session13() {
    const socketRef = useRef(null);

    const [status, setStatus] = useState("Connecting...");
    const [task, setTask] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    useEffect(() => {
        const socket = io(`${SERVER_URL}/errors`);

        socketRef.current = socket;

        socket.on("connect", () => {
            setStatus("Connected");
        });

        socket.on("disconnect", (reason) => {
            setStatus(`Disconnected: ${reason}`);
        });

        socket.on("connect_error", (error) => {
            setStatus(`Connection error: ${error.message}`);
        });

        socket.on("session13:welcome", (data) => {
            console.log(data.message);
        });

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, []);

    function processTask(simulateSlow = false, simulateServerError = false) {
        if (!task.trim()) {
            setResult({
                type: "error",
                message: "Please enter a task"
            });
            return;
        }

        if (!socketRef.current?.connected) {
            setResult({
                type: "error",
                message: "Server is not connected"
            });
            return;
        }

        setLoading(true);
        setResult(null);

        socketRef.current
            .timeout(ACK_TIMEOUT)
            .emit(
                "task:process",
                {
                    task,
                    simulateSlow,
                    simulateServerError
                },
                (error, response) => {
                    setLoading(false);

                    // ACK timeout
                    if (error) {
                        setResult({
                            type: "timeout",
                            message: "Server did not respond within 4 seconds."
                        });
                        return;
                    }

                    // Application-level error
                    if (!response.success) {
                        setResult({
                            type: "error",
                            message: response.message
                        });
                        return;
                    }

                    // Successful response
                    setResult({
                        type: "success",
                        message: response.message,
                        data: response.result
                    });

                    setTask("");
                }
            );
    }

    return (
        <div className="session13-container">
            <header className="session13-header">
                <p>SOCKET.IO COURSE · SESSION 13</p>
                <h1>Timeout & Error Handling</h1>
                <span>React + Node.js + Socket.IO</span>
            </header>

            <section className="error-card">
                <div className="connection-status">
                    <span>Connection Status</span>
                    <strong>{status}</strong>
                </div>

                <h2>Task Processing System</h2>

                <textarea
                    value={task}
                    onChange={(e) => setTask(e.target.value)}
                    placeholder="Enter your task..."
                    maxLength={120}
                />

                <div className="action-buttons">
                    <button
                        onClick={() => processTask(false, false)}
                        disabled={loading || status !== "Connected"}
                    >
                        Normal Request
                    </button>

                    <button
                        className="slow-button"
                        onClick={() => processTask(true, false)}
                        disabled={loading || status !== "Connected"}
                    >
                        Simulate Timeout
                    </button>

                    <button
                        className="error-button"
                        onClick={() => processTask(false, true)}
                        disabled={loading || status !== "Connected"}
                    >
                        Simulate Server Error
                    </button>
                </div>

                {loading && (
                    <div className="loading-message">
                        Waiting for server ACK...
                    </div>
                )}

                {result && (
                    <div className={`result-box ${result.type}`}>
                        <h3>
                            {result.type === "success"
                                ? "Request Successful"
                                : result.type === "timeout"
                                    ? "Request Timed Out"
                                    : "Request Failed"}
                        </h3>

                        <p>{result.message}</p>

                        {result.data && (
                            <div className="result-data">
                                <strong>Task ID:</strong>
                                <p>{result.data.id}</p>

                                <strong>Processed Task:</strong>
                                <p>{result.data.task}</p>
                            </div>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Session13;
