// Live connection count, only on the profile page
if (window.profileUserId && window.socket) {
    // Runs again after a reconnect, so the page stays in its room
    window.socket.on("connect", () => {
        window.socket.emit("join-profile", window.profileUserId);
    });

    window.socket.on("connection-updated", (data) => {
        const count = document.getElementById("connectionCount");

        if (count && data.userId === window.profileUserId) {
            count.textContent = data.connectionsCount;
        }
    });
}
