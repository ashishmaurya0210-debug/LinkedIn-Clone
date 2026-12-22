const cloudinary = require('../config/cloudinary');

// Uploads a file from memory and returns it in the shape our models store
module.exports.uploadImage = (fileBuffer, folder) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            { folder },
            (error, result) => {
                if (error) {
                    // Cloudinary rejects with a plain object, not an Error
                    return reject(new Error(`Cloudinary upload failed: ${error.message}`));
                }
                resolve({ url: result.secure_url, filename: result.public_id });
            }
        );

        uploadStream.end(fileBuffer);
    });
};
