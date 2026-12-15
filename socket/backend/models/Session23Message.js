
import mongoose from "mongoose";

const session23MessageSchema = new mongoose.Schema(
    {
        senderId: {
            type: String,
            required: true
        },

        senderUsername: {
            type: String,
            required: true
        },

        recipientId: {
            type: String,
            required: true
        },

        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },

        deliveredAt: {
            type: Date,
            default: null
        },

        readAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

session23MessageSchema.index({
    senderId: 1,
    recipientId: 1,
    createdAt: -1
});

session23MessageSchema.index({
    recipientId: 1,
    deliveredAt: 1
});

const Session23Message = mongoose.model(
    "Session23Message",
    session23MessageSchema
);

export default Session23Message;
