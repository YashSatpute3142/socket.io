
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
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
        }
    },
    {
        timestamps: true
    }
);

messageSchema.index({
    senderId: 1,
    recipientId: 1,
    createdAt: -1
});

const Session21Message = mongoose.model(
    "Session21Message",
    messageSchema
);

export default Session21Message;
