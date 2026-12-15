
import messageRepository from "../repositories/session21MessageRepository.js";

const allowedUsers = ["user-101", "admin-101"];

async function sendMessage(user, data) {
    const recipientId = data?.recipientId;

    const message =
        typeof data?.message === "string"
            ? data.message.trim()
            : "";

    if (!allowedUsers.includes(recipientId)) {
        return {
            success: false,
            message: "Invalid recipient"
        };
    }

    if (recipientId === user.id) {
        return {
            success: false,
            message: "You cannot message yourself"
        };
    }

    if (!message || message.length > 1000) {
        return {
            success: false,
            message: "Message must contain 1 to 1000 characters"
        };
    }

    const savedMessage = await messageRepository.createMessage({
        senderId: user.id,
        senderUsername: user.username,
        recipientId,
        message
    });

    return {
        success: true,
        message: "Message saved successfully",
        data: savedMessage
    };
}

async function getConversation(userId, recipientId) {
    if (!allowedUsers.includes(recipientId) || recipientId === userId) {
        return {
            success: false,
            message: "Invalid recipient"
        };
    }

    const messages = await messageRepository.getConversation(
        userId,
        recipientId
    );

    return {
        success: true,
        messages
    };
}

export default {
    sendMessage,
    getConversation
};
