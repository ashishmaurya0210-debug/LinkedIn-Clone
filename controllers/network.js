const User = require('../models/user');

module.exports.getNetwork = async(req , res) => {

    const user = await User.findById(req.user._id)
        .populate("receivedRequests")
        .populate("connections");

    res.render('posts/myNetwork.ejs' , {user});
};

module.exports.sendRequest = async(req , res) => {
    const { id } = req.params;
    const currentUser = await User.findById(req.user._id);
    const otherUser = await User.findById(id);

    if(!otherUser) {
        req.flash("error" , "User not found!");
        return res.redirect("/");
    }

    currentUser.sentRequests.push(otherUser._id);
    otherUser.receivedRequests.push(currentUser._id);

    await currentUser.save();
    await otherUser.save();

    req.flash("success" , "Connection request sent!");
    res.redirect(`/profile/${id}`);
};

module.exports.acceptRequest = async(req , res) => {
    const { id } = req.params;
    const currentUser = await User.findById(req.user._id);
    const otherUser = await User.findById(id);

    currentUser.receivedRequests.pull(otherUser._id);
    otherUser.sentRequests.pull(currentUser._id);

    currentUser.connections.push(otherUser._id);
    otherUser.connections.push(currentUser._id);

    await currentUser.save();
    await otherUser.save();

    req.flash("success" , "Connection accepted!");
    res.redirect("/myNetwork");
};

module.exports.getJobs = async(req , res) => {
    res.render('posts/jobs.ejs');
}