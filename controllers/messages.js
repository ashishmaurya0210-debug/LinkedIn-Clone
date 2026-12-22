const Conversation = require('../models/conversation');
const Message = require('../models/message');
const User = require('../models/user');
const ExpressError = require('../utils/ExpressError');

// Only returns a conversation the logged-in user is part of
function findMyConversation(req) {
    return Conversation.findOne({
        _id: req.params.conversationId,
        participants: req.user._id
    });
}

module.exports.inbox = async (req, res) => {
    const conversations = await Conversation.find({ participants: req.user._id })
        .populate('participants')
        .populate('lastMessage')
        .sort({ updatedAt: -1 });

    res.render('messages/inbox.ejs', { conversations });
};

module.exports.startConversation = async (req, res) => {
    const { userId } = req.params;

    if (req.user._id.equals(userId)) {
        req.flash('error', 'You cannot message yourself!');
        return res.redirect(`/profile/${userId}`);
    }

    const otherUser = await User.findById(userId);

    if (!otherUser) {
        req.flash('error', 'User not found!');
        return res.redirect('/');
    }

    const participants = [req.user._id, otherUser._id];

    const conversation =
        (await Conversation.findOne({ participants: { $all: participants } })) ||
        (await Conversation.create({ participants }));

    res.redirect(`/messages/${conversation._id}`);
};

module.exports.showConversation = async (req, res) => {
    const conversation = await findMyConversation(req).populate('participants');

    const otherUser = conversation?.participants.find(
        (person) => !person._id.equals(req.user._id)
    );

    if (!otherUser) {
        throw new ExpressError(404, 'Conversation not found!');
    }

    const messages = await Message.find({ conversation: conversation._id })
        .sort({ createdAt: 1 });

    res.render('messages/chat.ejs', { conversation, messages, otherUser });
};

module.exports.sendMessage = async (req, res) => {
    const rawText = req.body?.message?.text;
    const text = typeof rawText === 'string' ? rawText.trim() : '';

    if (!text) {
        throw new ExpressError(400, 'Message cannot be empty!');
    }

    const conversation = await findMyConversation(req);

    if (!conversation) {
        throw new ExpressError(404, 'Conversation not found!');
    }

    const message = await Message.create({
        conversation: conversation._id,
        sender: req.user._id,
        text
    });

    conversation.lastMessage = message._id;
    await conversation.save();

    // Send it to every open tab of both people
    const rooms = conversation.participants.map((id) => `user:${id}`);

    req.app.get('io').to(rooms).emit('new-message', {
        _id: message._id.toString(),
        conversationId: conversation._id.toString(),
        text: message.text,
        sender: {
            _id: req.user._id.toString(),
            username: req.user.username,
            profileImage: req.user.profileImage?.url || null
        },
        createdAt: message.createdAt
    });

    if (req.get('accept')?.includes('application/json')) {
        return res.status(201).json({ success: true });
    }

    res.redirect(`/messages/${conversation._id}`);
};
