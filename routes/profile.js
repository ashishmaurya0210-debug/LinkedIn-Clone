const express = require('express');
const wrapAsync = require('../utils/wrapAsync');
const Router = express.Router();
const profileController = require('../controllers/profile');
const { isLoggedIn } = require('../middleware.js');

const multer = require('multer');

const storage = multer.diskStorage({
    destination: function(req , file , cb) {
        cb(null , "public/uploads");
    },

    filename: function(req , file , cb) {
        const uniqueName = Date.now() + "-" + file.originalname;

        cb(null , uniqueName);
    }
});

const upload = multer({ storage });

Router
    .route('/profile/:id')
    .get(wrapAsync(profileController.profile));

Router
    .route('/profile/:id/avatar')
    .post(upload.single('avatar') , wrapAsync(profileController.avatar));

module.exports = Router;