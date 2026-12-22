const Posts = require('../models/posts');
const User = require('../models/user');
const ExpressError = require('../utils/ExpressError');
const { uploadImage } = require('../utils/uploadCloudinary.js');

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

    if(!req.file) {
        req.flash(
            "error" ,
            "Please select an image!"
        );

        return res.redirect(`/profile/${id}`);
    }

    const result = await uploadImage(
        req.file.buffer ,
        "linkedin-clone/profiles"
    );

    const updatedUser =
        await User.findByIdAndUpdate(id,
            {
                profileImage: {
                    url:result.secure_url,
                    filename: result.public_id
                }
            }, 
            {new: true}
        );

    if(!updatedUser) {
        req.flash(
            "error" ,
            "User not found!"
        );
        return res.redirect("/");
    }

    req.flash("success" , "Profile image updated!");

    res.redirect(`/profile/${id}`);
};