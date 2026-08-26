const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/users.model');
const AppError = require('../utils/app-error.util');

async function requireAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || typeof authHeader !== 'string') {
            throw new AppError('Authorization header is required', 401);
        }

        const [scheme, token] = authHeader.split(' ');
        if (scheme !== 'Bearer' || !token) {
            throw new AppError(
                'Authorization header must be Bearer token',
                401
            );
        }

        const payload = jwt.verify(token, config.jwtSecret);
        if (!payload.sub) {
            throw new AppError('Invalid or expired token', 401);
        }

        const user = await User.findById(payload.sub).lean();
        if (!user) {
            throw new AppError('Invalid or expired token', 401);
        }

        req.user = {
            id: user._id.toString(),
            email: user.email,
            name: user.name
        };

        return next();
    } catch (err) {
        return next(err);
    }
}

module.exports = {
    requireAuth
};
