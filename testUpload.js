require("dotenv").config();

const fs = require("fs");
const cloudinary = require("./config/cloudinary");

const fileBuffer = fs.readFileSync("./test.jpg");

cloudinary.uploader.upload_stream(
    {
        folder: "linkedin-clone/posts",
        resource_type: "image",
    },
    (error, result) => {
        if (error) {
            console.log("FULL ERROR:");
            console.dir(error, { depth: null });
        } else {
            console.log("UPLOAD SUCCESS!");
            console.log(result.secure_url);
        }
    }
).end(fileBuffer);