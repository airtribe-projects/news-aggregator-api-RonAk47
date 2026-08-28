const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/users.model');
const config = require('../config');
const AppError = require('../utils/app-error.util');

function normalizePreferences(preferences = []) {
    return [...new Set(preferences.map((item) => item.trim().toLowerCase()))];
}

function toPublicUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        preferences: user.preferences
    };
}

function signToken(userId) {
    return jwt.sign({ sub: userId }, config.jwtSecret, {
        expiresIn: config.jwtExpiresIn
    });
}

// Password hashing happens in the model's pre('save') hook, not here.
async function signup({ name, email, password, preferences = [] }) {
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
        throw new AppError('Email already registered', 400);
    }

    const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password,
        preferences: normalizePreferences(preferences)
    });

    return toPublicUser(user);
}

// Password is hidden on the schema (select: false) and must be requested
// explicitly to compare against the login attempt.
async function login({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select(
        '+password'
    );
    if (!user) {
        throw new AppError('Invalid credentials', 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw new AppError('Invalid credentials', 401);
    }

    const token = signToken(user._id.toString());
    return { token };
}

async function getPreferences(userId) {
    const user = await User.findById(userId).lean();
    if (!user) {
        throw new AppError('User not found', 404);
    }

    return user.preferences || [];
}

async function updatePreferences(userId, preferences) {
    const normalizedPreferences = normalizePreferences(preferences);
    const user = await User.findByIdAndUpdate(
        userId,
        { preferences: normalizedPreferences },
        { new: true, runValidators: true }
    ).lean();

    if (!user) {
        throw new AppError('User not found', 404);
    }

    return user.preferences || [];
}

module.exports = {
    signup,
    login,
    getPreferences,
    updatePreferences
};
