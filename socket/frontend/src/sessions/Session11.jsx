import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import "../styles/Session11.css";

const SERVER_URL = "http://localhost:3000";

function Session11() {
    const [chatStatus, setChatStatus] = useState("Connecting...");
    const [adminStatus, setAdminStatus] = useState("Connecting...");

    const [username, setUsername] = useState("");
    const [chatMessage, setChatMessage] = useState("");
    const [announcement, setAnnouncement] = useState("");

    const [chatMessages, setChatMessages] = useState([]);
    const [adminMessages, setAdminMessages] = useState([]);

    useEffect(() => {
        // Connect to the /chat namespace
        const chatSocket = io(`${SERVER_URL}/chat`);

        // Connect to the /admin namespace
        const adminSocket = io(`${SERVER_URL}/admin`);

        // CHAT NAMESPACE EVENTS
        chatSocket.on("connect", () => {
            setChatStatus("Connected");
        });

        chatSocket.on("disconnect", () => {
            setChatStatus("Disconnected");
        });

        chatSocket.on("connect_error", () => {
            setChatStatus("Connection error");
        });

        chatSocket.on("chat:welcome", (data) => {
            console.log(data.message);
        });

        chatSocket.on("chat:receive", (data) => {
            setChatMessages((previous) => [
                ...previous,
                data
            ]);
        });

        // ADMIN NAMESPACE EVENTS
        adminSocket.on("connect", () => {
            setAdminStatus("Connected");
        });

        adminSocket.on("disconnect", () => {
            setAdminStatus("Disconnected");
        });

        adminSocket.on("connect_error", () => {
            setAdminStatus("Connection error");
        });

        adminSocket.on("admin:welcome", (data) => {
            console.log(data.message);
        });

        adminSocket.on("admin:receive-announcement", (data) => {
            setAdminMessages((previous) => [
                ...previous,
                data
            ]);
        });

        // Cleanup when component unmounts
        return () => {
            chatSocket.disconnect();
            adminSocket.disconnect();
        };
    }, []);

    function sendChatMessage() {
        if (!username.trim() || !chatMessage.trim()) {
            return;
        }

        // This demo creates the connection inside useEffect.
        // We will keep socket references in Session 12 onward
        // when we expand the React socket architecture.
    }

    function sendAnnouncement() {
        if (!announcement.trim()) {
            return;
        }

        // Implemented below using a shared socket reference.
    }

    return (
        <div className="session-container">
            <header className="session-header">
                <p>SOCKET.IO COURSE · SESSION 11</p>
                <h1>Namespaces</h1>
                <span>
                    React + Node.js + Socket.IO
                </span>
            </header>

            <div className="namespace-grid">
                <section className="namespace-card chat-card">
                    <h2>Chat Namespace</h2>
                    <p className="namespace-path">/chat</p>

                    <p>
                        Status: <strong>{chatStatus}</strong>
                    </p>

                    <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Your username"
                    />

                    <input
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        placeholder="Write a chat message"
                    />

                    <button onClick={sendChatMessage}>
                        Send Chat Message
                    </button>

                    <div className="message-list">
                        {chatMessages.map((item, index) => (
                            <div className="message" key={index}>
                                <strong>{item.username}</strong>
                                <p>{item.message}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="namespace-card admin-card">
                    <h2>Admin Namespace</h2>
                    <p className="namespace-path">/admin</p>

                    <p>
                        Status: <strong>{adminStatus}</strong>
                    </p>

                    <input
                        value={announcement}
                        onChange={(e) => setAnnouncement(e.target.value)}
                        placeholder="Write an announcement"
                    />

                    <button onClick={sendAnnouncement}>
                        Send Announcement
                    </button>

                    <div className="message-list">
                        {adminMessages.map((item, index) => (
                            <div className="message" key={index}>
                                <strong>Announcement</strong>
                                <p>{item.message}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Session11;