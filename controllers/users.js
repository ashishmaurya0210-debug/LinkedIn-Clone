const User = require('../models/user');

module.exports.loginPage = async(req , res) => {
    res.render('users/login.ejs');
}

module.exports.loginRoute = (req , res) => {
    req.flash("success" , "LoggedIn successfully!");

    const redirectURL = res.locals.redirectURL || '/';
    delete req.session.redirectURL;

    res.redirect(redirectURL);
}

module.exports.signupPage = async(req , res) => {
    res.render('users/signup.ejs');
}

module.exports.signupRoute = async(req , res , next) => {
    const {username , email , password} = req.body;
    const newUser = new User({
        username , email
    });
    const registeredUser = await User.register(newUser , password);

    req.login(registeredUser , (err) => {
        if(err) {
            return next(err);
        }

        req.flash("success" , "Welcome to LinkedIn");
        res.redirect("/");
    });
}

module.exports.logoutRoute = async(req , res , next) => {
    req.logout(function(err){
        if(err) {
            return next(err);
        }
        req.flash("success" , "Logged Out successfully!");
        res.redirect("/");
    });
}