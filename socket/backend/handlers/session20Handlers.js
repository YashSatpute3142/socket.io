
import taskService from "../services/session20Service.js";

function registerTaskHandlers(socket) {
    const user = socket.data.user;

    socket.on("task:create", async (data, callback) => {
        if (typeof callback !== "function") {
            return;
        }

        try {
            const result = await taskService.createTask(
                user.id,
                data
            );

            callback(result);
        } catch (error) {
            console.error("Task creation error:", error);

            callback({
                success: false,
                message: "Internal server error"
            });
        }
    });

    socket.on("task:list", async (callback) => {
        if (typeof callback !== "function") {
            return;
        }

        try {
            const result = await taskService.getUserTasks(user.id);

            callback(result);
        } catch (error) {
            console.error("Task retrieval error:", error);

            callback({
                success: false,
                message: "Could not retrieve tasks"
            });
        }
    });
}

export default registerTaskHandlers;
