const cloudinary = require('../config/cloudinary.js');

module.exports.uploadImage = async(
    fileBuffer ,
    folder
) => {

    return new Promise(
        (resolve , reject) => {

            const uploadStream = cloudinary.uploader.upload_stream(
                    {
                        folder: folder
                    },
                    (error , result) => {
                        if(error) {
                            return reject(error);
                        }
                        resolve(result);
                    }
                );
            uploadStream.end(fileBuffer);
        }
    );
};