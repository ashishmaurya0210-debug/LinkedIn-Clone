require("dotenv").config();

const cloudinary = require("./config/cloudinary");

console.log("Cloud name:", process.env.CLOUDINARY_CLOUD_NAME);
console.log("API key exists:", !!process.env.CLOUDINARY_API_KEY);
console.log("API secret exists:", !!process.env.CLOUDINARY_API_SECRET);

cloudinary.api.ping()
    .then(result => {
        console.log("Cloudinary connected successfully:", result);
    })
    .catch(err => {
        console.error("Cloudinary error:", err);
    });