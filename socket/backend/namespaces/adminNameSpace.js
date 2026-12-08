function setupAdminNamespace(io) {
    const adminNamespace = io.of("/admin");

    adminNamespace.on("connection", (socket) => {
        console.log("Admin Namesapce conneted: ", socket.id);

        socket.emit("admin:welcome", {
            message: "Welcome to AdminNamspace!"
        })

        socket.on("admin:message", (data) => {

            if(
                !data ||
                typeof data.message !== "string"
            ){
                return
            }

            const message = data.message.trim()

            if(!message || message.lenght > 300){
                return
            }

            const annauncementData = {
                message,
                timestamp: new Date().toISOString()
            }

            console.log(`[ADMIN]: ${message}`);
            
            adminNamespace.emit("admin-recice-announcement",
                annauncementData
            )
        })

        socket.on("disconnect", (reason) => {
            console.log(
                "Admin Namespace disconnected",
                socket.id,
                reason
            );
            
        })
        
    })

    return adminNamespace
}

module.exports = setupAdminNamespace;