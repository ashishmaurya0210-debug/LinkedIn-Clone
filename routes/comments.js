const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync.js');
const commentController = require('../controllers/comments.js');
const { isCommentOwner, isLoggedIn } = require('../middleware.js');

router
    .route('/home/:id/comments')
    .post(isLoggedIn , wrapAsync(commentController.comment));

router
    .route('/home/:id/comments/:commentId')
    .put(isLoggedIn , isCommentOwner , wrapAsync(commentController.updateComment))
    .delete(isLoggedIn , isCommentOwner , wrapAsync(commentController.destroyComment));

module.exports = router;