const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync.js');
const networkController = require('../controllers/network.js');
const { isLoggedIn } = require('../middleware.js');

router
    .route('/myNetwork')
    .get(isLoggedIn , wrapAsync(networkController.getNetwork));

router
    .route('/network/connect/:id')
    .post(
        isLoggedIn,
        wrapAsync(networkController.sendRequest)
    );

router
    .route('/network/accept/:id')
    .post(
        isLoggedIn,
        wrapAsync(networkController.acceptRequest)
    );

router
    .route('/jobs')
    .get(wrapAsync(networkController.getJobs));

module.exports = router;