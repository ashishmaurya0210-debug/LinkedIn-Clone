const Post = require('../models/post');
const Comment = require('../models/comment');

module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        // Only GET pages can be reopened after login
        if (req.method === 'GET') {
            req.session.redirectURL = req.originalUrl;
        }
        req.flash('error', 'You must be logged in to do that!');
        return res.redirect('/login');
    }
    next();
};

module.exports.isPostOwner = async (req, res, next) => {
    const { id } = req.params;
    const post = await Post.findById(id);

    if (!post) {
        req.flash('error', 'Post not found');
        return res.redirect('/');
    }

    if (!post.author?.equals(req.user._id)) {
        req.flash('error', "You don't have permission");
        return res.redirect(`/home/${id}`);
    }
    next();
};

module.exports.isCommentOwner = async (req, res, next) => {
    const { id, commentId } = req.params;
    const comment = await Comment.findById(commentId);

    if (!comment) {
        req.flash('error', 'Comment not found!');
        return res.redirect(`/home/${id}`);
    }

    if (!comment.author?.equals(req.user._id)) {
        req.flash('error', "You don't have permission!");
        return res.redirect(`/home/${id}`);
    }
    next();
};

module.exports.isProfileOwner = (req, res, next) => {
    const { id } = req.params;

    if (!req.user._id.equals(id)) {
        req.flash('error', 'You can only change your own profile!');
        return res.redirect(`/profile/${id}`);
    }
    next();
};

// Passport resets the session on login, so keep the URL before that happens
module.exports.saveRedirectURL = (req, res, next) => {
    res.locals.redirectURL = req.session.redirectURL;
    next();
};
