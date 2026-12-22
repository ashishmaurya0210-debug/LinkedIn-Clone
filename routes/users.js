const express = require('express');
const router = express.Router();
const passport = require('passport');
const wrapAsync = require('../utils/wrapAsync.js');
const userController = require('../controllers/users.js');
const { saveRedirectURL } = require('../middleware.js');

router
    .route('/login')
    .get(wrapAsync(userController.loginPage))
    .post(
        saveRedirectURL,
        passport.authenticate('local' , {
            failureRedirect: '/login',
            failureFlash: true
        }),
        userController.loginRoute);

router
    .route('/signup')
    .get(wrapAsync(userController.signupPage))
    .post(wrapAsync(userController.signupRoute));

router
    .route('/logout')
    .get(userController.logoutRoute);

router
    .route('/search')
    .get(wrapAsync(userController.searchUsers));

module.exports = router;
