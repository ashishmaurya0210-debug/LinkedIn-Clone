const { isValidObjectId } = require('mongoose');

/*
 * Rooms:
 *   user:<id>     private messages, joined only from the logged-in session
 *   post:<id>     new comments on a post page
 *   profile:<id>  live connection count on a profile page
 *
 * The prefixes matter. The browser chooses the post/profile id, so without
 * a prefix and an id check it could ask to join someone else's user room.
 */
module.exports = function registerSockets(io) {
    io.on('connection', (socket) => {
        const userId = socket.request.session?.userId;

        if (userId) {
            socket.join(`user:${userId}`);
        }

        socket.on('join-post', (postId) => {
            if (typeof postId === 'string' && isValidObjectId(postId)) {
                socket.join(`post:${postId}`);
            }
        });

        socket.on('join-profile', (profileId) => {
            if (typeof profileId === 'string' && isValidObjectId(profileId)) {
                socket.join(`profile:${profileId}`);
            }
        });
    });
};
