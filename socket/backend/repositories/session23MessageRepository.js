
import Session23Message from "../models/Session23Message.js";

async function createMessage(data) {
    return await Session23Message.create(data);
}

async function getPendingMessages(userId) {
    return await Session23Message.find({
        recipientId: userId,
        deliveredAt: null
    })
        .sort({ createdAt: 1 })
        .limit(100)
        .lean();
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

async function markDelivered(messageId, recipientId) {
    return await Session23Message.findOneAndUpdate(
        {
            _id: messageId,
            recipientId,
            deliveredAt: null
        },
        {
            $set: {
                deliveredAt: new Date()
            }
        },
        {
            new: true
        }
    );
}

async function markRead(messageId, recipientId) {
    return await Session23Message.findOneAndUpdate(
        {
            _id: messageId,
            recipientId,
            deliveredAt: { $ne: null },
            readAt: null
        },
        {
            $set: {
                readAt: new Date()
            }
        },
        {
            new: true
        }
    );
}

export default {
    createMessage,
    getPendingMessages,
    getConversation,
    markDelivered,
    markRead
};
