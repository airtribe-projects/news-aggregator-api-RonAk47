const AppError = require('../utils/app-error.util');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_SEARCH_KEYWORD_LENGTH = 128;
const MAX_ARTICLE_ID_LENGTH = 512;

function ensureObjectBody(req) {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        throw new AppError('Request body must be a JSON object', 400);
    }
}

function ensureValidPreferences(preferences) {
    if (!Array.isArray(preferences)) {
        throw new AppError('Preferences must be an array of strings', 400);
    }

    if (preferences.some((item) => typeof item !== 'string' || !item.trim())) {
        throw new AppError(
            'Preferences must be an array of non-empty strings',
            400
        );
    }
}

function validateSignup(req, res, next) {
    try {
        ensureObjectBody(req);

        const { name, email, password, preferences } = req.body;

        if (!name || typeof name !== 'string' || !name.trim()) {
            throw new AppError('Name is required', 400);
        }

        if (!email || typeof email !== 'string' || !email.trim()) {
            throw new AppError('Email is required', 400);
        }

        if (!EMAIL_REGEX.test(email.trim())) {
            throw new AppError('Email format is invalid', 400);
        }

        if (!password || typeof password !== 'string') {
            throw new AppError('Password is required', 400);
        }

        if (password.length < MIN_PASSWORD_LENGTH) {
            throw new AppError(
                `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
                400
            );
        }

        if (preferences !== undefined) {
            ensureValidPreferences(preferences);
        }

        next();
    } catch (err) {
        next(err);
    }
}

function validateLogin(req, res, next) {
    try {
        ensureObjectBody(req);

        const { email, password } = req.body;

        if (!email || typeof email !== 'string' || !email.trim()) {
            throw new AppError('Email is required', 400);
        }

        if (!EMAIL_REGEX.test(email.trim())) {
            throw new AppError('Email format is invalid', 400);
        }

        if (!password || typeof password !== 'string') {
            throw new AppError('Password is required', 400);
        }

        next();
    } catch (err) {
        next(err);
    }
}

function validatePreferencesUpdate(req, res, next) {
    try {
        ensureObjectBody(req);

        const { preferences } = req.body;
        ensureValidPreferences(preferences);

        next();
    } catch (err) {
        next(err);
    }
}

function validateSearchKeywordParam(req, res, next) {
    try {
        const { keyword } = req.params;

        if (!keyword || typeof keyword !== 'string' || !keyword.trim()) {
            throw new AppError('Search keyword is required', 400);
        }

        if (keyword.trim().length > MAX_SEARCH_KEYWORD_LENGTH) {
            throw new AppError('Search keyword is too long', 400);
        }

        next();
    } catch (err) {
        next(err);
    }
}

function validateArticleIdParam(req, res, next) {
    try {
        const { id } = req.params;

        if (!id || typeof id !== 'string' || !id.trim()) {
            throw new AppError('Article id is required', 400);
        }

        if (id.trim().length > MAX_ARTICLE_ID_LENGTH) {
            throw new AppError('Article id is too long', 400);
        }

        next();
    } catch (err) {
        next(err);
    }
}

module.exports = {
    validateSignup,
    validateLogin,
    validatePreferencesUpdate,
    validateSearchKeywordParam,
    validateArticleIdParam
};
