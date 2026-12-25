const express = require('express');
const router = express.Router();
const passport = require('../config/passport');
const { socialLogins } = passport;
const userController = require('../controllers/users');
const { saveRedirectURL } = require('../middleware/auth');

// /auth/google and /auth/github, plus the pages they send people back to
for (const provider of Object.keys(socialLogins)) {
    if (!socialLogins[provider]) continue;

    router.get(`/auth/${provider}`, passport.authenticate(provider));

    router.get(
        `/auth/${provider}/callback`,
        saveRedirectURL,
        userController.socialLogin(provider)
    );
}

module.exports = router;
