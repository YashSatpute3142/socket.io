
import session20Auth from "../middleware/session20Auth.js";
import registerTaskHandlers from "../handlers/session20Handlers.js";

function setupSession20(io) {
    const namespace = io.of("/architecture");

    namespace.use(session20Auth);

    namespace.on("connection", (socket) => {
        console.log(
            `${socket.data.user.username} connected to architecture`
        );

        socket.emit("architecture:welcome", {
            message: "Connected to layered Socket.IO architecture",
            user: socket.data.user
        });

        registerTaskHandlers(socket);

        socket.on("disconnect", () => {
            console.log(
                `${socket.data.user.username} disconnected from architecture`
            );
        });
    });
}

export default setupSession20;
