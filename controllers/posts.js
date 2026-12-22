const Posts = require('../models/posts');
const User = require('../models/user');
const ExpressError = require('../utils/ExpressError');
const { uploadImage } = require('../utils/uploadCloudinary.js');


//index page
module.exports.index = async(req , res) => {
    if(!req.user) {
        return res.render("users/welcome.ejs");
    }

    const currentUser = await User.findById(req.user._id);
    const allowedUser = [...currentUser.connections , currentUser._id];


    const posts = await Posts.find({
        author: {
            $in : allowedUser
        }
    })
     .populate('author')
     .populate({
        path: 'comments',
        populate: {
            path: 'author'
        }
     })
     .sort({
        createdAt: -1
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

        const result = await uploadImage(
            req.file.buffer ,
            "linkedin-clone/posts"
        );

        newPost.image = {
            url: result.secure_url,
            filename: result.public_id
        };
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
        const result = await uploadImage(req.file.buffer , "linkedin-clone/posts");

        updatedPost.image = {
            url: result.secure_url,
            filename: result.public_id
        };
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