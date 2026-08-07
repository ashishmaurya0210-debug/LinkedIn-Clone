const Posts = require('../models/posts');
const ExpressError = require('../utils/ExpressError');


//index page
module.exports.index = async(req , res) => {
    const posts = await Posts.find({})
     .populate('author')
     .populate({
        path: 'comments',
        populate: {
            path: 'author'
        }
     });

     res.render('posts/home.ejs' , { posts });
};

///show route
module.exports.showPost = async(req , res) => {
    const { id } = req.params;
    const post = await Posts.findById(id)
     .populate('author')
     .populate({
        path: 'comments',
        populate: {
            path: 'author'
        }
     });

    if(!post) {
        throw new ExpressError(404 , "Post not found!!");
    }

    res.render('posts/show.ejs' , { post });
};

module.exports.createNewPost = async(req , res) => {
    const newPost = new Posts(req.body.post);

    newPost.author = req.user._id;
    newPost.username = req.user.username;

    if(req.file) {
        const url =`/uploads/${req.file.filename}`;
        const filename = req.file.filename;
        newPost.image = {url , filename};
    }

    await newPost.save();

    req.flash("success" , "New Post Created");
    res.redirect('/');
}

module.exports.renderEditForm = async(req , res) => {
    const { id } = req.params;
    const post = await Posts.findById(id);

    if(!post) {
        req.flash("error" , "Post not found!");
        return res.redirect("/");
    }

    res.render('posts/edit.ejs' , { post });
}

module.exports.updatedPost = async(req , res) => {
    const { id } = req.params;
    const updatedPost = await Posts.findByIdAndUpdate(id , req.body.post , {new : true});

    if(!updatedPost) {
        throw new ExpressError(404 , "Post not found");
    }

    if(req.file) {
        const url = `/uploads/${req.file.filename}`;
        const filename = req.file.filename;

        updatedPost.image = {url , filename};
        await updatedPost.save();
    }

    req.flash("success" , "Post Updated successfully");
    res.redirect(`/home/${updatedPost._id}`);
}

module.exports.destroyRoute = async(req , res) => {
    const { id } = req.params;
    const deletePost = await Posts.findByIdAndDelete(id);

    if(!deletePost) {
        throw new ExpressError(404 , "Post not found");
    }

    req.flash("success" , "Post deleted!!");
    res.redirect('/');
}