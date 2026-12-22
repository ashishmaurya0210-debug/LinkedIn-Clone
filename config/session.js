const mongoose = require('mongoose');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');

const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;

// Call this after connectDB(): sessions are stored in the same database,
// so users stay logged in when the server restarts.
module.exports = function createSession() {
    if (!process.env.SESSION_SECRET) {
        throw new Error('SESSION_SECRET is missing. Copy .env.example to .env and fill it in.');
    }

    return session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
            client: mongoose.connection.getClient(),
            dbName: mongoose.connection.name,
            touchAfter: 24 * 60 * 60
        }),
        cookie: {
            maxAge: ONE_WEEK,
            httpOnly: true,
            sameSite: 'lax',
            secure: 'auto'
        }
    });
};
