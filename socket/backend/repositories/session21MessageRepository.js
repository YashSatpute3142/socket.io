
import Session21Message from "../models/Session21Message.js";

async function createMessage(messageData) {
    return await Session21Message.create(messageData);
}

async function getConversation(userId, recipientId) {
    return await Session21Message.find({
        $or: [
            {
                senderId: userId,
                recipientId: recipientId
            },
            {
                senderId: recipientId,
                recipientId: userId
            }
        ]
    })
        .sort({ createdAt: 1 })
        .limit(50)
        .lean();
}

export default {
    createMessage,
    getConversation
};
