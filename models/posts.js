const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const postsSchema = new Schema({
    username: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    image: {
        filename: {
            type: String,
            default: "postImage"
        },
        url: {
            type: String,
            default: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800"
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    comments: [
        {
            type: Schema.Types.ObjectId,
            ref: 'Comments',
        }
    ],
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    likes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        }
    ]
})

const Posts = mongoose.model('Posts' , postsSchema);
module.exports = Posts; 