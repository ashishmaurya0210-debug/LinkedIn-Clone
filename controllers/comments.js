const Post = require('../models/post');
const Comment = require('../models/comment');
const ExpressError = require('../utils/ExpressError');

function readCommentText(req) {
    const text = req.body?.comment?.text;

    if (typeof text !== 'string' || !text.trim()) {
        throw new ExpressError(400, 'Comment cannot be empty!');
    }
    return text.trim();
}

module.exports.createComment = async (req, res) => {
    const { id } = req.params;
    const text = readCommentText(req);

    if (!(await Post.exists({ _id: id }))) {
        throw new ExpressError(404, 'Post not found!');
    }

    const comment = await Comment.create({ text, author: req.user._id });
    await Post.updateOne({ _id: id }, { $push: { comments: comment._id } });

    req.app.get('io').to(`post:${id}`).emit('comment-added', {
        postId: id,
        _id: comment._id.toString(),
        text: comment.text,
        author: {
            _id: req.user._id.toString(),
            username: req.user.username,
            profileImage: req.user.profileImage?.url || null
        }
    });

    if (req.get('accept')?.includes('application/json')) {
        return res.status(201).json({ success: true });
    }

    req.flash('success', 'Comment added successfully!');
    res.redirect(`/home/${id}`);
};

module.exports.updateComment = async (req, res) => {
    const { id, commentId } = req.params;
    const text = readCommentText(req);

    await Comment.updateOne({ _id: commentId }, { text });

    req.flash('success', 'Comment updated successfully!');
    res.redirect(`/home/${id}`);
};

module.exports.destroyComment = async (req, res) => {
    const { id, commentId } = req.params;

    await Post.updateOne({ _id: id }, { $pull: { comments: commentId } });
    await Comment.deleteOne({ _id: commentId });

    req.flash('success', 'Comment deleted successfully!');
    res.redirect(`/home/${id}`);
};
