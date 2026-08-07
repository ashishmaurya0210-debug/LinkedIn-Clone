const Posts = require('./models/posts');
const Comment = require('./models/comment');

module.exports.isLoggedIn = async(req , res , next) => {
    if(!req.isAuthenticated()) {
        req.session.redirectURL = req.originalUrl;
        req.flash("error" , "You must be login to create a post!");
        return res.redirect('/login');
    }
    next();
}

module.exports.isPostOwner = async(req , res , next) => {
    const { id } = req.params;
    const post = await Posts.findById(id);

    if(!post) {
        req.flash("error" , "Post not found");
        return res.redirect('/');
    }

    if(!post.author.equals(req.user._id)) {
        req.flash("error" , "You don't have permission");
        return res.redirect(`/home/${id}`);
    }
    next();
}

module.exports.isCommentOwner = async(req , res , next) => {
    const { commentId } = req.params;
    const comment = await Comment.findById(commentId);

    if(!comment) {
        req.flash("error" , "Comment not found!");
        return res.redirect('/');
    }

    if(!comment.author.equals(req.user._id)) {
        req.flash("error" , "You don't have permission!");
        return res.redirect("/");
    }
    next();
}

module.exports.saveRedirectURL = (req, res, next) => {
    if (req.session.redirectURL) {
        res.locals.redirectURL = req.session.redirectURL;
    }
    next();
};

