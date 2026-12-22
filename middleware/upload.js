const multer = require('multer');
const ExpressError = require('../utils/ExpressError');

// Files stay in memory and are then streamed to Cloudinary
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
            return cb(new ExpressError(400, 'Only image files are allowed.'));
        }
        cb(null, true);
    }
});

module.exports = upload;
