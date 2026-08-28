const AppError = require('../utils/app-error.util');

// Express json() throws a SyntaxError with extra fields when the body is
// not valid JSON; treat that as 400 instead of 500.
function isInvalidJsonError(err) {
    return (
        err instanceof SyntaxError &&
        err.status === 400 &&
        (err.type === 'entity.parse.failed' ||
            Object.prototype.hasOwnProperty.call(err, 'body'))
    );
}

// Maps AppError, mongoose, JWT, and JSON-parse failures to HTTP responses.
function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({ message: err.message });
    }

    if (isInvalidJsonError(err)) {
        return res
            .status(400)
            .json({ message: 'Invalid JSON in request body' });
    }

    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors)
            .map((e) => e.message)
            .join(', ');
        return res.status(400).json({ message });
    }

    if (err.code === 11000) {
        const field = err.keyValue && Object.keys(err.keyValue)[0];
        const message = field
            ? `${field.charAt(0).toUpperCase()}${field.slice(1)} already registered`
            : 'Duplicate value violates a unique constraint';
        return res.status(400).json({ message });
    }

    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }

    console.error(err);
    return res.status(500).json({ message: 'Internal server error' });
}

module.exports = errorHandler;
