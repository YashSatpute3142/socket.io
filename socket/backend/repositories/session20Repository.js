
import { randomUUID } from "node:crypto";

const tasks = new Map();

function createTask(userId, title) {
    const task = {
        id: randomUUID(),
        userId,
        title,
        createdAt: new Date().toISOString()
    };

    tasks.set(task.id, task);

    return task;
}

function getTasksByUser(userId) {
    return [...tasks.values()].filter(
        (task) => task.userId === userId
    );
}

export default {
    createTask,
    getTasksByUser
};
