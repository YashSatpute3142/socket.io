
const onlineUsers = new Map();

function addUserSocket(user) {
    const existingSockets = onlineUsers.get(user.id);

    const becameOnline = !existingSockets || existingSockets.size === 0;

    if (!existingSockets) {
        onlineUsers.set(user.id, {
            username: user.username,
            sockets: new Set()
        });
    }

    onlineUsers.get(user.id).sockets.add(user.socketId);

    return {
        becameOnline,
        onlineUsers: getOnlineUsers()
    };
}

async function getConversation(userId, recipientId) {
    if (
        !allowedUsers.includes(recipientId) ||
        recipientId === userId
    ) {
        return [];
    }

    return await messageRepository.getConversation(
        userId,
        recipientId
    );
}

function removeUserSocket(userId, socketId) {
    const user = onlineUsers.get(userId);

    if (!user) {
        return {
            wentOffline: false,
            onlineUsers: getOnlineUsers()
        };
    }

    user.sockets.delete(socketId);

    if (user.sockets.size === 0) {
        onlineUsers.delete(userId);

        return {
            wentOffline: true,
            onlineUsers: getOnlineUsers()
        };
    }

    return {
        wentOffline: false,
        onlineUsers: getOnlineUsers()
    };
}

function getOnlineUsers() {
    return [...onlineUsers.entries()].map(([userId, user]) => ({
        userId,
        username: user.username,
        socketCount: user.sockets.size,
        status: "online"
    }));
}

export default {
    addUserSocket,
    removeUserSocket,
    getOnlineUsers,
    getConversation
};
