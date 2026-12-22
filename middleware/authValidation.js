const Joi = require('joi');

const signupValidation = (req, res, next) => {
    const schema = Joi.object({
        name: Joi.string().required(),
        email: Joi.string().email().required(),
        phone: Joi.string().length(10).required(),
        password: Joi.string().min(8).required(),
    });
    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ message: "Bad Request", error });
    }
    next();
};

const loginValidation = (req, res, next) => {
    const schema = Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().min(8).required(),
    });
    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ message: "Bad Request", error });
    }
    next();
};

const isLoggedIn = (req, res, next) => {
    if (req.session && req.session.userEmail) {
        return next(); // User is logged in, proceed to the next middleware
    } else {
        req.flash('flashMessage', 'You must be logged in to submit a review.');
        return res.redirect('/login'); // Redirect to login if not logged in
    }
};

module.exports = { signupValidation, loginValidation, isLoggedIn };
