const Post = require('../models/post');
const User = require('../models/user');
const ExpressError = require('../utils/ExpressError');
const { uploadImage } = require('../utils/uploadCloudinary');

// Decides which button the profile page shows
function getConnectionStatus(me, otherId) {
    if (!me) return 'none';

    const has = (list) => list.some((id) => id.equals(otherId));

    if (has(me.connections)) return 'connected';
    if (has(me.receivedRequests)) return 'received';
    if (has(me.sentRequests)) return 'sent';
    return 'none';
}

module.exports.showProfile = async (req, res) => {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
        throw new ExpressError(404, 'User not found!');
    }

    const posts = await Post.find({ author: id })
        .populate('author')
        .populate({ path: 'comments', populate: { path: 'author' } })
        .sort({ createdAt: -1 });

    res.render('profile/profile.ejs', {
        user,
        posts,
        isOwnProfile: Boolean(req.user?._id.equals(user._id)),
        connectionStatus: getConnectionStatus(req.user, user._id)
    });
};

module.exports.updateAvatar = async (req, res) => {
    const { id } = req.params;

    if (!req.file) {
        req.flash('error', 'Please select an image!');
        return res.redirect(`/profile/${id}`);
    }

    const profileImage = await uploadImage(req.file.buffer, 'linkedin-clone/profiles');
    await User.updateOne({ _id: req.user._id }, { profileImage });

    req.flash('success', 'Profile image updated!');
    res.redirect(`/profile/${id}`);
};
