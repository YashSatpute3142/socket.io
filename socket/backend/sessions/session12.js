function setupAckNamespace(io) {
    const ackNamespace = io.of("/ack");

    ackNamespace.on("connection", (socket) => {
        console.log("ACK namespace connected:", socket.id);

        socket.emit("ack:welcome", {
            message: "Welcome to the ACK demonstration!"
        });

        // Receive task with an acknowledgement callback
        socket.on("task:submit", (data, callback) => {
            console.log("Received task:", data);

            // Make sure an acknowledgement callback exists
            if (typeof callback !== "function") {
                return;
            }

            // Validate the incoming data
            if (
                !data ||
                typeof data.task !== "string" ||
                !data.task.trim()
            ) {
                callback({
                    success: false,
                    message: "Task cannot be empty"
                });

                return;
            }

            const task = data.task.trim();

            if (task.length > 100) {
                callback({
                    success: false,
                    message: "Task must be under 100 characters"
                });

                return;
            }

            // Simulate successful task processing
            const savedTask = {
                id: Date.now(),
                task,
                createdAt: new Date().toISOString()
            };

            console.log("Task processed:", savedTask);

            // Send ACK response to the client
            callback({
                success: true,
                message: "Task submitted successfully!",
                task: savedTask
            });
        });

        socket.on("disconnect", (reason) => {
            console.log(
                "ACK namespace disconnected:",
                socket.id,
                reason
            );
        });
    });

    return ackNamespace;
}

module.exports = setupAckNamespace;
