const Post = require('../models/post');
const ExpressError = require('../utils/ExpressError');

// The page the like button was on, if it was one of ours
function previousPage(req) {
    try {
        const url = new URL(req.get('referer'));
        if (url.host === req.get('host')) {
            return url.pathname + url.search;
        }
    } catch {
        // No referer, or not a URL
    }
    return '/';
}

module.exports.likePost = async (req, res) => {
    const post = await Post.findById(req.params.id);

    if (!post) {
        throw new ExpressError(404, 'Post not found!');
    }

    const alreadyLiked = post.likes.some((userId) => userId.equals(req.user._id));

    // $addToSet cannot store the same like twice, even on a double click
    await Post.updateOne(
        { _id: post._id },
        alreadyLiked
            ? { $pull: { likes: req.user._id } }
            : { $addToSet: { likes: req.user._id } }
    );

    req.flash('success', alreadyLiked ? 'Post unliked!' : 'Post liked!');
    res.redirect(previousPage(req));
};
