require('dotenv').config();

const express = require("express");
const app = express();
const port = process.env.PORT || 8080;
const path = require('path');
const ejs_mate = require('ejs-mate');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const passport = require('passport');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const LocalStrategy = require('passport-local');
const flash = require('connect-flash');

const User = require('./models/user');

//route files
const postRoutes = require('./routes/posts.js');
const commentRoutes = require('./routes/comments.js');
const userRoutes = require('./routes/users.js');
const likeRoutes = require('./routes/like.js');
const profileRoute = require('./routes/profile.js');
const networkRoute = require('./routes/network.js');
const messageRoutes = require('./routes/messages.js');

//socket.io
const http = require('http');
const server = http.createServer(app);
const { Server } = require('socket.io');

const io = new Server(server);

//make io available inside controllers
app.set("io" , io);

io.on("connection", (socket) => {

    console.log("Connected:", socket.id);

    const userId =
        socket.request.session?.userId;

    console.log("Socket User ID:", userId);

    if(userId) {

        socket.join(`user:${userId}`);

        console.log(
            `${socket.id} joined user:${userId}`
        );
    }


    socket.on("join-post", (postId) => {

        if(!postId) {
            return;
        }

        socket.join(postId);
    });


    socket.on("disconnect", () => {

        console.log("Disconnected:", socket.id);

    });

});


//ejs setup
app.engine('ejs', ejs_mate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));


//express middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, 'public')));


//database connection
main()
.then(() => {
    console.log('Connected to MongoDB');
})
.catch((err) => {
    console.error(err);
});

async function main() {
    await mongoose.connect(
        process.env.MONGO_URL
    );
}


//session options
const sessionOptions = {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,

    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true
    }
};


//cookie and session
app.use(cookieParser("mysecretkey"));
const sessionMiddleware = session(sessionOptions);
app.use(sessionMiddleware);
io.engine.use(sessionMiddleware);


//flash
app.use(flash());


//passport authentication
app.use(passport.initialize());
app.use(passport.session());

passport.use(
    new LocalStrategy(
        User.authenticate()
    )
);

passport.serializeUser(
    User.serializeUser()
);

passport.deserializeUser(
    User.deserializeUser()
);


//local variables for ejs
app.use((req , res , next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;

    next();
});


//routes
app.use(userRoutes);
app.use(postRoutes);
app.use(commentRoutes);
app.use(likeRoutes);
app.use(profileRoute);
app.use(networkRoute);
app.use(messageRoutes);


//page not found
app.all("/*splat", (req , res) => {
    res.status(404).send("Page not found");
});


//error handling middleware
app.use((err , req , res , next) => {
    let {
        statusCode = 500 ,
        message = "Something went wrong!"
    } = err;

    res.status(statusCode)
        .render('error.ejs' , { err });
});


//start server
server.listen(port , () => {
    console.log(`server is running on ${port}`);
});


