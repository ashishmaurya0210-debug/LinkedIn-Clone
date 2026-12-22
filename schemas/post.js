const Joi = require('joi');

module.exports.postSchema = Joi.object({
    post: Joi.object({
        description: Joi.string().trim().required().label('Post content')
    }).required()
});
