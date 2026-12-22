const express = require('express');
const wrapAsync = require('../utils/wrapAsync');
const Router = express.Router();
const profileController = require('../controllers/profile');
const { isLoggedIn } = require('../middleware.js');

const multer = require('multer');

const storage = multer.memoryStorage();

const upload = multer({ storage });

Router
    .route('/profile/:id')
    .get(wrapAsync(profileController.profile));

Router
    .route('/profile/:id/avatar')
    .post(upload.single('avatar') , wrapAsync(profileController.avatar));

module.exports = Router;