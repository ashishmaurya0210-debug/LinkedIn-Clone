const User = require('../models/user');

module.exports.loginPage = (req, res) => {
    res.render('users/login.ejs');
};

module.exports.loginUser = (req, res) => {
    // Read by the socket connection to find the user's private room
    req.session.userId = req.user._id.toString();

    req.flash('success', 'Logged in successfully!');
    res.redirect(res.locals.redirectURL || '/');
};

module.exports.signupPage = (req, res) => {
    res.render('users/signup.ejs');
};

module.exports.signupUser = async (req, res, next) => {
    const { username, email, password } = req.body ?? {};
    let user;

    try {
        user = await User.register(new User({ username, email }), password);
    } catch (err) {
        // Username taken, missing password, ...: show it on the form
        const userMistake = err.name === 'ValidationError' ||
            /^(UserExists|MissingUsername|MissingPassword)Error$/.test(err.name);

        if (!userMistake) {
            throw err;
        }
        req.flash('error', err.message);
        return res.redirect('/signup');
    }

    req.login(user, (err) => {
        if (err) {
            return next(err);
        }

        req.session.userId = user._id.toString();
        req.flash('success', 'Welcome to LinkedIn');
        res.redirect('/');
    });
};

module.exports.logoutUser = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash('success', 'Logged out successfully!');
        res.redirect('/');
    });
};

module.exports.searchUsers = async (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    if (!query) {
        return res.redirect('/');
    }

    // Treat characters like ( * . as plain text, not as a regex
    const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const users = await User.find({
        username: { $regex: safeQuery, $options: 'i' }
    }).limit(50);

    res.render('users/search.ejs', { users, query });
};
