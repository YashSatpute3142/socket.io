
import taskRepository from "../repositories/session20Repository.js";
import validateTaskInput from "../validators/session20Validator.js";

async function createTask(userId, data) {
    const validation = validateTaskInput(data);

    if (!validation.valid) {
        return {
            success: false,
            message: validation.message
        };
    }

    const task = taskRepository.createTask(
        userId,
        validation.title
    );

    return {
        success: true,
        message: "Task created successfully",
        task
    };
}

async function getUserTasks(userId) {
    const tasks = taskRepository.getTasksByUser(userId);

    return {
        success: true,
        tasks
    };
}

export default {
    createTask,
    getUserTasks
};
