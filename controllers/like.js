const ExpressError = require('../utils/ExpressError');
const Posts = require('../models/posts');

module.exports.likePost = async(req , res) => {
    const { id } = req.params;
    const post = await Posts.findById(id);

    if(!post) {
        throw new ExpressError(404 , "Post not found!");
    }

    const index = post.likes.findIndex(userId => {
        return userId.equals(req.user._id);
    });

    if(index === -1) {
        post.likes.push(req.user._id);
        req.flash("success" , "Post liked!");
    } else {
        post.likes.splice(index , 1);
        req.flash("success" , "Post Unliked!");
    }
    await post.save();
    res.redirect('/');
}