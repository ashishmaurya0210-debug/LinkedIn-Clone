const mongoose = require('mongoose');

module.exports = async function connectDB() {
    if (!process.env.MONGO_URL) {
        throw new Error('MONGO_URL is missing. Copy .env.example to .env and fill it in.');
    }

    await mongoose.connect(process.env.MONGO_URL);
    console.log('Connected to MongoDB');
};
