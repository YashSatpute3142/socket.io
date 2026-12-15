
function validateTaskInput(data) {
    if (!data || typeof data !== "object") {
        return {
            valid: false,
            message: "Invalid request data"
        };
    }

    if (typeof data.title !== "string") {
        return {
            valid: false,
            message: "Task title must be a string"
        };
    }

    const title = data.title.trim();

    if (!title) {
        return {
            valid: false,
            message: "Task title cannot be empty"
        };
    }

    if (title.length > 100) {
        return {
            valid: false,
            message: "Task title cannot exceed 100 characters"
        };
    }

    return {
        valid: true,
        title
    };
}

export default validateTaskInput;
