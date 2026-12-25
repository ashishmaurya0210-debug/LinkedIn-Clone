const passport = require('passport');
const LocalStrategy = require('passport-local');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/user');
const { findOrCreateSocialUser } = require('../utils/socialLogin');

const {
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GITHUB_CLIENT_ID,
    GITHUB_CLIENT_SECRET
} = process.env;

// Username and password
passport.use(new LocalStrategy(User.authenticate()));

// A button only appears once its keys are set, so the site works without them
const socialLogins = {
    google: Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET),
    github: Boolean(GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET)
};

// Shared by both: turn the provider's profile into one of our users
const verify = (idField) => async (req, accessToken, refreshToken, profile, done) => {
    try {
        const { user, message } = await findOrCreateSocialUser(idField, profile, req.user);
        done(null, user || false, { userMessage: message });
    } catch (err) {
        done(err);
    }
};

// state: true makes sure the login that comes back is the one we started
if (socialLogins.google) {
    passport.use(new GoogleStrategy({
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: '/auth/google/callback',
        scope: ['profile', 'email'],
        state: true,
        passReqToCallback: true
    }, verify('googleId')));
}

if (socialLogins.github) {
    passport.use(new GitHubStrategy({
        clientID: GITHUB_CLIENT_ID,
        clientSecret: GITHUB_CLIENT_SECRET,
        callbackURL: '/auth/github/callback',
        scope: ['user:email'],
        state: true,
        passReqToCallback: true
    }, verify('githubId')));
}

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

module.exports = passport;
module.exports.socialLogins = socialLogins;
