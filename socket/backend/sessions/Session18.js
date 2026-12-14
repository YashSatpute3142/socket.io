
function setupSession18(io) {
    const namespace = io.of("/volatile");

    namespace.on("connection", (socket) => {
        console.log("Connected:", socket.id);

        socket.on("cursor:move", (data) => {
            const x = Number(data?.x);
            const y = Number(data?.y);

            if (
                !Number.isFinite(x) ||
                !Number.isFinite(y) ||
                x < 0 || x > 100 ||
                y < 0 || y > 100
            ) {
                return;
            }

            socket.broadcast.volatile.emit("cursor:update", {
                socketId: socket.id,
                x,
                y
            });
        });

        socket.on("disconnect", () => {
            console.log("Disconnected:", socket.id);
        });
    });
}

export default setupSession18;
