const express = require('express');
const router = express.Router();
const passport = require('passport');
const wrapAsync = require('../utils/wrapAsync');
const userController = require('../controllers/users');
const { saveRedirectURL } = require('../middleware/auth');

router
    .route('/login')
    .get(userController.loginPage)
    .post(
        saveRedirectURL,
        passport.authenticate('local', {
            failureRedirect: '/login',
            failureFlash: true
        }),
        userController.loginUser
    );

router
    .route('/signup')
    .get(userController.signupPage)
    .post(wrapAsync(userController.signupUser));

router.get('/logout', userController.logoutUser);
router.get('/search', wrapAsync(userController.searchUsers));

module.exports = router;
