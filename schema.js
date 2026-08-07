const Joi = require("joi");

const postSchema = Joi.object({
    post: Joi.object({
        description: Joi.string().required()
    }).required()
});

module.exports.postSchema = postSchema;
