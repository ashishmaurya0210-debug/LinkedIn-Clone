const mongoose = require('mongoose');
const initData = require('./data');
const Posts = require('../models/posts');

main()
.then(() => console.log("connected to MongoDB"))
.catch(err => console.error(err));

async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/linkedIn');
}

const initDB = async() => {
    await Posts.deleteMany({});
    await Posts.insertMany(initData.data);
    console.log('Database initialized with sample data');
}

initDB();