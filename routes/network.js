const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync.js');
const networkController = require('../controllers/network.js');

router
    .route('/myNetwork')
    .get(wrapAsync(networkController.getNetwork));

router
    .route('/jobs')
    .get(wrapAsync(networkController.getJobs));

module.exports = router;