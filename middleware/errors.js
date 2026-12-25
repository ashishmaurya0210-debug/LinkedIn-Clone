const ExpressError = require('../utils/ExpressError');

module.exports.notFound = (req, res, next) => {
    next(new ExpressError(404, 'Page not found'));
};

module.exports.errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message;

    if (err.name === 'CastError') {
        // An id in the URL that is not a valid MongoDB id
        statusCode = 404;
        message = 'Page not found';
    } else if (err.name === 'ValidationError') {
        statusCode = 400;
    } else if (err.name === 'MulterError') {
        statusCode = 400;
        message = err.code === 'LIMIT_FILE_SIZE'
            ? 'Image is too large. The limit is 5 MB.'
            : 'Image could not be uploaded.';
    }

    // showMessage: already logged, and the message is written for visitors
    if (statusCode >= 500 && !err.showMessage) {
        // Keep the details in the server log, not on the page
        console.error(err);
        message = 'Something went wrong!';
    }

    // Still needed if the failure happened before setLocals ran
    res.locals.success ??= [];
    res.locals.error ??= [];
    res.locals.currUser ??= req.user;

    res.status(statusCode).render('error.ejs', { statusCode, message });
};
