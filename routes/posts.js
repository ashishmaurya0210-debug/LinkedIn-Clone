const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync.js');
const ExpressError = require('../utils/ExpressError.js');
const { postSchema } = require('../schema.js');
// const Posts = require('../models/posts');
const { isLoggedIn , isPostOwner } = require('../middleware.js');
const postController = require('../controllers/posts.js');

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
// const {storage} = require --> this i will open when i have to do the cloud uploading

const validatePost = (req , res , next) => {
    const { error } = postSchema.validate(req.body);

    if(error) {
        throw new ExpressError(400 , error.details[0].message);
    }
    next();
}

router
    .route('/')
    .get(isLoggedIn , wrapAsync(postController.index));

router
    .route('/home/:id')
    .get(wrapAsync(postController.showPost))
    .delete(isLoggedIn , isPostOwner , wrapAsync(postController.destroyRoute));

router
    .route('/posts')
    .post(isLoggedIn , upload.single("post[image]") , validatePost , wrapAsync(postController.createNewPost));

router
    .route('/home/:id/edit')
    .get(isLoggedIn , isPostOwner , wrapAsync(postController.renderEditForm))
    .put(isLoggedIn , isPostOwner , upload.single("post[image]") , validatePost , wrapAsync(postController.updatedPost));

module.exports = router;