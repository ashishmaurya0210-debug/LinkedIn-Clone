const Posts = require('../models/posts');
const ExpressError = require('../utils/ExpressError');
const Comment = require('../models/comment');

module.exports.comment = async(req , res) => {
    const { id } = req.params;
    const post = await Posts.findById(id);

    if(!post) {
        throw new ExpressError(404 , "Post not found!");
    }

    const text = req.body.comment?.text?.trim();

    if(!text) {
        throw new ExpressError(400 , "comment not found!");
    }

    const comment = new Comment({
        text : text,
        author: req.user._id
    });

    await comment.save();
    post.comments.push(comment._id);
    await post.save();

    const populatedComment = await Comment.findById(comment._id)
                                                                .populate('author');

    const commentData = {
        postId: id,
        _id: populatedComment._id.toString(),
        text: populatedComment.text,
        author: {
            _id: populatedComment.author._id.toString(),
            username: populatedComment.author.username,
            profileImage: populatedComment.author.profileImage && 
                        populatedComment.author.profileImage.url 
                        ? populatedComment.author.profileImage.url 
                        : null
        }
    } 
    const io = req.app.get("io");
    io.to(id).emit("comment-added" , commentData);

    if(req.get("accept") && req.get("accept").includes("application/json")) {
        return res.status(201).json({
            success: true
        });
    }

    req.flash("success" , "Comment added successfully!");
    return res.redirect(`/home/${id}`);
}

module.exports.updateComment = async(req , res) => {
    const { id , commentId } = req.params;
    const updatedComment = await Comment.findByIdAndUpdate(commentId , {text : req.body.comment.text});

    req.flash("success" , "Comment updated successfully!");
    res.redirect(`/home/${id}`);
}

module.exports.destroyComment = async(req , res) => {
    const { id , commentId } = req.params;
    const updatedPost = await Posts.findByIdAndUpdate(id , {$pull : {comments : commentId }});
    const deletedComment = await Comment.findByIdAndDelete(commentId);

    req.flash("success" , "Comment deleted successfully!");
    res.redirect(`/home/${id}`);
}
