const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose").default;

// console.log(passportLocalMongoose);
// console.log(typeof passportLocalMongoose);

const userSchema = new Schema({
    profileImage: {
        filename: {
            type: String,
            default: "postImage"
        },
        url: {
            type: String,
            default: 'https://cdn-icons-png.flaticon.com/512/149/149071.png'
        }
    },
    email: {
        type: String,
        required: true
    },
    connections: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],
    sentRequests: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],
    receivedRequests: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ]
});

userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", userSchema);