const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync.js');
const { isLoggedIn } = require('../middleware/auth');
const likeController = require('../controllers/like.js');

router
    .route('/home/:id/like')
    .post(
        isLoggedIn ,
        wrapAsync(likeController.likePost)
    );

module.exports = router;