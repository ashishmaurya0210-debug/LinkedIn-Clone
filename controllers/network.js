const User = require('../models/user');

module.exports.getNetwork = async (req, res) => {
    const user = await User.findById(req.user._id)
        .populate('receivedRequests')
        .populate('connections');

    res.render('network/index.ejs', { user });
};

module.exports.sendRequest = async (req, res) => {
    const { id } = req.params;
    const me = req.user;

    if (me._id.equals(id)) {
        req.flash('error', 'You cannot connect with yourself!');
        return res.redirect(`/profile/${id}`);
    }

    const otherUser = await User.findById(id);

    if (!otherUser) {
        req.flash('error', 'User not found!');
        return res.redirect('/');
    }

    const has = (list) => list.some((userId) => userId.equals(otherUser._id));

    if (has(me.connections)) {
        req.flash('error', 'You are already connected!');
        return res.redirect(`/profile/${id}`);
    }

    if (has(me.receivedRequests)) {
        req.flash('error', 'This person already sent you a request. Accept it here.');
        return res.redirect('/myNetwork');
    }

    await User.updateOne({ _id: me._id }, { $addToSet: { sentRequests: otherUser._id } });
    await User.updateOne({ _id: otherUser._id }, { $addToSet: { receivedRequests: me._id } });

    req.flash('success', 'Connection request sent!');
    res.redirect(`/profile/${id}`);
};

module.exports.acceptRequest = async (req, res) => {
    const { id } = req.params;
    const otherUser = await User.findById(id);

    if (!otherUser) {
        req.flash('error', 'User not found!');
        return res.redirect('/myNetwork');
    }

    // Matches only if that person really sent a request
    const me = await User.findOneAndUpdate(
        { _id: req.user._id, receivedRequests: otherUser._id },
        {
            $pull: { receivedRequests: otherUser._id, sentRequests: otherUser._id },
            $addToSet: { connections: otherUser._id }
        },
        { returnDocument: 'after' }
    );

    if (!me) {
        req.flash('error', 'No connection request from this user!');
        return res.redirect('/myNetwork');
    }

    const other = await User.findByIdAndUpdate(
        otherUser._id,
        {
            $pull: { sentRequests: me._id, receivedRequests: me._id },
            $addToSet: { connections: me._id }
        },
        { returnDocument: 'after' }
    );

    // Update the count on any open profile page
    const io = req.app.get('io');
    [me, other].filter(Boolean).forEach((user) => {
        io.to(`profile:${user._id}`).emit('connection-updated', {
            userId: user._id.toString(),
            connectionsCount: user.connections.length
        });
    });

    req.flash('success', 'Connection accepted!');
    res.redirect('/myNetwork');
};

module.exports.getJobs = (req, res) => {
    res.render('network/jobs.ejs');
};

module.exports.getNotifications = async (req, res) => {
    const user = await User.findById(req.user._id).populate('receivedRequests');

    res.render('notifications/index.ejs', { requests: user.receivedRequests });
};
