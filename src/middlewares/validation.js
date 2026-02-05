const Joi = require('joi');

const signupSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(4).max(20).required(),
    name: Joi.string().required(),
    nickname: Joi.string().max(10)
});

module.exports = { signupSchema };