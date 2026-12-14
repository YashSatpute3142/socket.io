
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session18.css";

function Session18() {
    const socketRef = useRef(null);
    const throttleRef = useRef(0);

    const [connected, setConnected] = useState(false);
    const [remoteCursor, setRemoteCursor] = useState(null);
    const [sentCount, setSentCount] = useState(0);
    const [receivedCount, setReceivedCount] = useState(0);

    useEffect(() => {
        const socket = io("http://localhost:3000/volatile");

        socketRef.current = socket;

        socket.on("connect", () => {
            setConnected(true);
        });

        socket.on("disconnect", () => {
            setConnected(false);
            setRemoteCursor(null);
        });

        socket.on("cursor:update", (data) => {
            setRemoteCursor(data);
            setReceivedCount((count) => count + 1);
        });

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, []);

    function handleMouseMove(event) {
        const now = Date.now();

        // Limit updates to roughly 30 per second
        if (now - throttleRef.current < 33) {
            return;
        }

        throttleRef.current = now;

        const rect = event.currentTarget.getBoundingClientRect();

        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;

        if (!socketRef.current?.connected) {
            return;
        }

        socketRef.current.volatile.emit("cursor:move", {
            x,
            y
        });

        setSentCount((count) => count + 1);
    }

    return (
        <div className="session18">
            <h1>Session 18: Volatile Events</h1>

            <div className="s18-status">
                Connection: {connected ? "Connected" : "Disconnected"}
            </div>

            <div
                className="s18-board"
                onMouseMove={handleMouseMove}
            >
                <p>Move your mouse inside this area.</p>

                {remoteCursor && (
                    <div
                        className="s18-remote-cursor"
                        style={{
                            left: `${remoteCursor.x}%`,
                            top: `${remoteCursor.y}%`
                        }}
                    >
                        <span>Other user</span>
                    </div>
                )}
            </div>

            <div className="s18-stats">
                <p>Updates sent: {sentCount}</p>
                <p>Updates received: {receivedCount}</p>
            </div>

            <p>
                Open this application in two browser tabs to test
                real-time cursor tracking.
            </p>
        </div>
    );
}

export default Session18;
