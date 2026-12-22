const ExpressError = require('../utils/ExpressError');
const { postSchema } = require('../schemas/post');

module.exports.validatePost = (req, res, next) => {
    const { error, value } = postSchema.validate(req.body ?? {});

    if (error) {
        throw new ExpressError(400, error.details[0].message);
    }

    req.body = value;
    next();
};
