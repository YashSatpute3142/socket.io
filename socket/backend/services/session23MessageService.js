
import messageRepository from "../repositories/session23MessageRepository.js";

const allowedUsers = ["user-101", "admin-101"];

async function sendMessage(user, data) {
    const recipientId = data?.recipientId;

    const message =
        typeof data?.message === "string"
            ? data.message.trim()
            : "";

    if (!allowedUsers.includes(recipientId) || recipientId === user.id) {
        return {
            success: false,
            message: "Invalid recipient"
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
        data: savedMessage
    };
}

async function getConversation(userId, recipientId) {
    const messages = await Session23Message.find({
        $or: [
            { senderId: userId, recipientId },
            { senderId: recipientId, recipientId: userId }
        ]
    })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

    return messages.reverse();
}

async function getPendingMessages(userId) {
    return await messageRepository.getPendingMessages(userId);
}

async function markDelivered(messageId, recipientId) {
    return await messageRepository.markDelivered(
        messageId,
        recipientId
    );
}

async function markRead(messageId, recipientId) {
    return await messageRepository.markRead(
        messageId,
        recipientId
    );
}

export default {
    sendMessage,
    getPendingMessages,
    markDelivered,
    markRead,
    getConversation
};
