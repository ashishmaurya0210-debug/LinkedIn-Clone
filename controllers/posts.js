const Post = require('../models/post');
const Comment = require('../models/comment');
const ExpressError = require('../utils/ExpressError');
const { uploadImage } = require('../utils/uploadCloudinary');

const POST_FOLDER = 'linkedin-clone/posts';
const withComments = { path: 'comments', populate: { path: 'author' } };

module.exports.index = async (req, res) => {
    if (!req.user) {
        return res.render('users/welcome.ejs');
    }

    // Feed: my posts and my connections' posts
    const authors = [...req.user.connections, req.user._id];

    const posts = await Post.find({ author: { $in: authors } })
        .populate('author')
        .populate(withComments)
        .sort({ createdAt: -1 });

    // Skip posts whose author account no longer exists
    res.render('posts/home.ejs', { posts: posts.filter((post) => post.author) });
};

module.exports.showPost = async (req, res) => {
    const post = await Post.findById(req.params.id)
        .populate('author')
        .populate(withComments);

    if (!post || !post.author) {
        throw new ExpressError(404, 'Post not found!');
    }

    res.render('posts/show.ejs', { post });
};

module.exports.createPost = async (req, res) => {
    const post = new Post({
        description: req.body.post.description,
        author: req.user._id,
        username: req.user.username
    });

    if (req.file) {
        post.image = await uploadImage(req.file.buffer, POST_FOLDER);
    }

    await post.save();

    req.flash('success', 'New post created!');
    res.redirect('/');
};

module.exports.renderEditForm = async (req, res) => {
    const post = await Post.findById(req.params.id);

    if (!post) {
        throw new ExpressError(404, 'Post not found!');
    }

    res.render('posts/edit.ejs', { post });
};

module.exports.updatePost = async (req, res) => {
    const post = await Post.findById(req.params.id);

    if (!post) {
        throw new ExpressError(404, 'Post not found!');
    }

    post.description = req.body.post.description;

    if (req.file) {
        post.image = await uploadImage(req.file.buffer, POST_FOLDER);
    }

    await post.save();

    req.flash('success', 'Post updated successfully!');
    res.redirect(`/home/${post._id}`);
};

module.exports.destroyPost = async (req, res) => {
    const post = await Post.findByIdAndDelete(req.params.id);

    if (!post) {
        throw new ExpressError(404, 'Post not found!');
    }

    // Do not leave the post's comments behind in the database
    await Comment.deleteMany({ _id: { $in: post.comments } });

    req.flash('success', 'Post deleted!');
    res.redirect('/');
};
