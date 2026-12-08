
function setupSession13(io) {
    const errorNamespace = io.of("/errors");

    errorNamespace.on("connection", (socket) => {
        console.log("Session 13 connected:", socket.id);

        socket.emit("session13:welcome", {
            message: "Welcome to Timeout and Error Handling!"
        });

        socket.on("task:process", async (data, callback) => {
            console.log("Task request received:", data);

            // Check if ACK callback exists
            if (typeof callback !== "function") {
                return;
            }

            try {
                // Validate incoming data
                if (
                    !data ||
                    typeof data.task !== "string" ||
                    !data.task.trim()
                ) {
                    callback(null, {
                        success: false,
                        message: "Task cannot be empty"
                    });

                    return;
                }

                const task = data.task.trim();

                if (task.length > 100) {
                    callback(null, {
                        success: false,
                        message: "Task must be under 100 characters"
                    });

                    return;
                }

                // Simulate processing time
                const delay = data.simulateSlow ? 7000 : 500;

                await new Promise((resolve) => {
                    setTimeout(resolve, delay);
                });

                // Simulate an unexpected server failure
                if (data.simulateServerError) {
                    throw new Error("Simulated internal server error");
                }

                const result = {
                    id: Date.now(),
                    task,
                    processedAt: new Date().toISOString()
                };

                console.log("Task processed:", result);

                callback(null, {
                    success: true,
                    message: "Task processed successfully!",
                    result
                });

            } catch (error) {
                console.error("Task processing error:", error);

                // Send a safe error response
                callback(null, {
                    success: false,
                    message: "Something went wrong on the server"
                });
            }
        });

        socket.on("disconnect", (reason) => {
            console.log(
                "Session 13 disconnected:",
                socket.id,
                reason
            );
        });
    });

    return errorNamespace;
}

module.exports = setupSession13;
