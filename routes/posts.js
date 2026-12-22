const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync');
const postController = require('../controllers/posts');
const upload = require('../middleware/upload');
const { validatePost } = require('../middleware/validate');
const { isLoggedIn, isPostOwner } = require('../middleware/auth');

router.get('/', wrapAsync(postController.index));

router.post(
    '/posts',
    isLoggedIn,
    upload.single('post[image]'),
    validatePost,
    wrapAsync(postController.createPost)
);

router
    .route('/home/:id')
    .get(wrapAsync(postController.showPost))
    .delete(isLoggedIn, isPostOwner, wrapAsync(postController.destroyPost));

router
    .route('/home/:id/edit')
    .get(isLoggedIn, isPostOwner, wrapAsync(postController.renderEditForm))
    .put(
        isLoggedIn,
        isPostOwner,
        upload.single('post[image]'),
        validatePost,
        wrapAsync(postController.updatePost)
    );

module.exports = router;
