require('dotenv').config();

const http = require('http');
const path = require('path');
const express = require('express');
const ejsMate = require('ejs-mate');
const methodOverride = require('method-override');
const flash = require('connect-flash');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const createSession = require('./config/session');
const passport = require('./config/passport');
const registerSockets = require('./sockets');
const setLocals = require('./middleware/locals');
const { notFound, errorHandler } = require('./middleware/errors');

const userRoutes = require('./routes/users');
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const commentRoutes = require('./routes/comments');
const likeRoutes = require('./routes/like');
const profileRoutes = require('./routes/profile');
const networkRoutes = require('./routes/network');
const messageRoutes = require('./routes/messages');

const port = process.env.PORT || 8080;

const app = express();
const server = http.createServer(app);
const io = new Server(server);

async function start() {
    // Connect first, so the app never accepts requests it cannot serve
    await connectDB();
    const sessionMiddleware = createSession();

    // Needed for secure cookies behind a host's proxy (Render, Railway, ...)
    app.set('trust proxy', 1);

    // Tells the pages which social login buttons to show
    app.locals.socialLogins = passport.socialLogins;

    // Makes io available inside controllers
    app.set('io', io);

    // Views
    app.engine('ejs', ejsMate);
    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'views'));

    // Request parsing and static files
    app.use(express.static(path.join(__dirname, 'public')));
    app.use(express.urlencoded({ extended: true }));
    app.use(methodOverride('_method'));

    // Session, flash and login
    app.use(sessionMiddleware);
    app.use(flash());
    app.use(passport.initialize());
    app.use(passport.session());
    app.use(setLocals);

    // Sockets share the same session as the pages
    io.engine.use(sessionMiddleware);
    registerSockets(io);

    // Routes
    app.use(userRoutes);
    app.use(authRoutes);
    app.use(postRoutes);
    app.use(commentRoutes);
    app.use(likeRoutes);
    app.use(profileRoutes);
    app.use(networkRoutes);
    app.use(messageRoutes);

    app.use(notFound);
    app.use(errorHandler);

    server.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });
}

start().catch((err) => {
    console.error('Could not start the server:', err.message);
    process.exit(1);
});
