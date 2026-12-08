
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session12.css";

const SERVER_URL = "http://localhost:3000";

function Session12() {
    const socketRef = useRef(null);

    const [status, setStatus] = useState("Connecting...");
    const [task, setTask] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const socket = io(`${SERVER_URL}/ack`);

        socketRef.current = socket;

        socket.on("connect", () => {
            setStatus("Connected");
        });

        socket.on("disconnect", () => {
            setStatus("Disconnected");
        });

        socket.on("connect_error", () => {
            setStatus("Connection error");
        });

        socket.on("ack:welcome", (data) => {
            console.log(data.message);
        });

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, []);

    function submitTask() {
        if (!task.trim()) {
            setResult({
                success: false,
                message: "Please enter a task"
            });
            return;
        }

        if (!socketRef.current?.connected) {
            setResult({
                success: false,
                message: "Server is not connected"
            });
            return;
        }

        setLoading(true);
        setResult(null);

        socketRef.current.emit(
            "task:submit",
            { task },
            (response) => {
                setResult(response);
                setLoading(false);

                if (response.success) {
                    setTask("");
                }
            }
        );
    }

    return (
        <div className="session12-container">
            <header className="session12-header">
                <p>SOCKET.IO COURSE · SESSION 12</p>
                <h1>Acknowledgements (ACK)</h1>
                <span>React + Node.js + Socket.IO</span>
            </header>

            <section className="ack-card">
                <div className="connection-status">
                    <span>Status</span>
                    <strong>{status}</strong>
                </div>

                <h2>Task Submission</h2>

                <p>
                    Submit a task and wait for the
                    server acknowledgement.
                </p>

                <textarea
                    value={task}
                    onChange={(e) => setTask(e.target.value)}
                    placeholder="Enter your task..."
                    maxLength={150}
                />

                <button
                    onClick={submitTask}
                    disabled={loading || status !== "Connected"}
                >
                    {loading ? "Waiting for ACK..." : "Submit Task"}
                </button>

                {result && (
                    <div
                        className={
                            result.success
                                ? "ack-result success"
                                : "ack-result error"
                        }
                    >
                        <h3>
                            {result.success
                                ? "ACK Received: Success"
                                : "ACK Received: Failed"}
                        </h3>

                        <p>{result.message}</p>

                        {result.task && (
                            <div className="saved-task">
                                <strong>Task ID:</strong>
                                <p>{result.task.id}</p>

                                <strong>Submitted Task:</strong>
                                <p>{result.task.task}</p>
                            </div>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Session12;
