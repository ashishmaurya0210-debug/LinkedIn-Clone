const Conversation = require('../models/conversation');
const Message = require('../models/message');
const User = require('../models/user');
const ExpressError = require('../utils/ExpressError');


module.exports.inbox = async(req , res) => {

    const conversations = await Conversation.find({
        participants: req.user._id
    })
    .populate("participants")
    .populate({
        path: "lastMessage",
        populate: {
            path: "sender"
        }
    })
    .sort({
        updatedAt: -1
    });


    res.render("messages/inbox.ejs" , {
        conversations
    });
};


module.exports.startConversation = async(req , res) => {

    const { userId } = req.params;


    if(req.user._id.equals(userId)) {

        req.flash("error" , "You cannot message yourself!");

        return res.redirect(`/profile/${userId}`);
    }


    const otherUser = await User.findById(userId);


    if(!otherUser) {

        req.flash("error" , "User not found!");

        return res.redirect("/");
    }


    let conversation = await Conversation.findOne({
        participants: {
            $all: [
                req.user._id,
                otherUser._id
            ]
        }
    });


    if(!conversation) {

        conversation = new Conversation({
            participants: [
                req.user._id,
                otherUser._id
            ]
        });

        await conversation.save();
    }


    res.redirect(
        `/messages/${conversation._id}`
    );
};


module.exports.showConversation = async(req , res) => {

    const { conversationId } = req.params;


    const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: req.user._id
    })
    .populate("participants");


    if(!conversation) {

        throw new ExpressError(
            404,
            "Conversation not found!"
        );
    }


    const messages = await Message.find({
        conversation: conversationId
    })
    .populate("sender")
    .sort({
        createdAt: 1
    });


    const otherUser =
        conversation.participants.find(
            person =>
                !person._id.equals(req.user._id)
        );


    res.render("messages/chat.ejs" , {
        conversation,
        messages,
        otherUser
    });
};


module.exports.sendMessage = async(req , res) => {

    const { conversationId } = req.params;

    const text =
        req.body.message?.text?.trim();


    if(!text) {

        throw new ExpressError(
            400,
            "Message cannot be empty!"
        );
    }


    const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: req.user._id
    });


    if(!conversation) {

        throw new ExpressError(
            404,
            "Conversation not found!"
        );
    }

    const message = new Message({
        conversation: conversation._id,
        sender: req.user._id,
        text: text
    });

    await message.save();

    conversation.lastMessage = message._id;

    await conversation.save();

    await message.populate("sender");

    const receiverId = conversation.participants.find(
            id =>
                !id.equals(req.user._id)
        );

    const messageData = {
        _id: message._id,
        conversationId: conversation._id.toString(),
        text: message.text,
        sender: {
            _id: message.sender._id,
            username: message.sender.username,
            profileImage:
                message.sender.profileImage?.url || null
        },
        createdAt: message.createdAt
    };

    const io = req.app.get("io");

    io.to(`user:${req.user._id}`)
      .to(`user:${receiverId}`)
      .emit(
          "new-message",
          messageData
      );

    if(
        req.get("accept")
            ?.includes("application/json")
    ) {
        return res.status(201).json({
            success: true
        });
    }

    res.redirect(
        `/messages/${conversationId}`
    );
};