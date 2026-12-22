const express = require('express');
const router = express.Router();

const wrapAsync = require('../utils/wrapAsync.js');

const {
    isLoggedIn
} = require('../middleware/auth');

const messageController =
    require('../controllers/messages.js');


router
    .route('/messages')
    .get(
        isLoggedIn,
        wrapAsync(
            messageController.inbox
        )
    );


router
    .route('/messages/start/:userId')
    .post(
        isLoggedIn,
        wrapAsync(
            messageController.startConversation
        )
    );


router
    .route('/messages/:conversationId')
    .get(
        isLoggedIn,
        wrapAsync(
            messageController.showConversation
        )
    )
    .post(
        isLoggedIn,
        wrapAsync(
            messageController.sendMessage
        )
    );


module.exports = router;