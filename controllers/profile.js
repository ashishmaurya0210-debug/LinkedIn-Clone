const Posts = require('../models/posts');
const User = require('../models/user');
const ExpressError = require('../utils/ExpressError');

module.exports.profile = async(req , res) => {
    const { id } = req.params;
    const foundUser = await User.findById(id);

    if(!foundUser) {
        throw new ExpressError(404 , "User not found!");
    }

    const foundPost = await Posts.find({ author: id })
        .populate('author')
        .populate({
            path: "comments",
            populate: {
                path: "author"
            }
        });

    res.render('profile/profile.ejs' , {user : foundUser , posts : foundPost });
}

module.exports.avatar = async(req , res) => {
    const { id } = req.params;

    const updatedUser = await User.findById(id);

    if(!updatedUser) {
        throw new ExpressError(404 , "User not found!");
    }

    if(!req.file) {
        req.flash("error" , "No file uploaded");
        return res.redirect(`/profile/${id}`);
    }

    const url = `/uploads/${req.file.filename}`;
    const filename = req.file.filename;

    updatedUser.profileImage = {
        url,
        filename
    };

    await updatedUser.save();

    req.flash("success" , "Profile-image updated!");
    res.redirect(`/profile/${updatedUser._id}`);
}

