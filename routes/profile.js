const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync');
const profileController = require('../controllers/profile');
const upload = require('../middleware/upload');
const { isLoggedIn, isProfileOwner } = require('../middleware/auth');

router.get('/profile/:id', wrapAsync(profileController.showProfile));

router.post(
    '/profile/:id/avatar',
    isLoggedIn,
    isProfileOwner,
    upload.single('avatar'),
    wrapAsync(profileController.updateAvatar)
);

module.exports = router;
