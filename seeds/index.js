/*
 * Fills a LOCAL database with demo users and posts: npm run seed
 *
 * It deletes existing posts first, so it does not read MONGO_URL from .env.
 * That way it cannot wipe your live database by accident.
 * To use another database: SEED_MONGO_URL=... npm run seed
 */
const mongoose = require('mongoose');
const { data } = require('./data');
const User = require('../models/user');
const Post = require('../models/post');
const Comment = require('../models/comment');

const url = process.env.SEED_MONGO_URL || 'mongodb://127.0.0.1:27017/linkedIn';
const DEMO_PASSWORD = 'demo1234';

async function seed() {
    await mongoose.connect(url);

    await Post.deleteMany({});
    await Comment.deleteMany({});

    const users = [];

    for (const { username } of data) {
        const email = `${username.toLowerCase().replace(/\s+/g, '.')}@example.com`;
        const user = (await User.findOne({ username })) ||
            (await User.register(new User({ username, email }), DEMO_PASSWORD));
        users.push(user);
    }

    // Connect the demo users to each other so the feed is not empty
    for (const user of users) {
        const others = users.filter((other) => !other._id.equals(user._id));
        await User.updateOne(
            { _id: user._id },
            { $addToSet: { connections: { $each: others.map((other) => other._id) } } }
        );
    }

    await Post.insertMany(data.map((post, i) => ({ ...post, author: users[i]._id })));

    console.log(`Added ${data.length} posts. Log in as "${users[0].username}" / "${DEMO_PASSWORD}"`);
}

seed()
    .catch((err) => {
        console.error('Seeding failed:', err.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
