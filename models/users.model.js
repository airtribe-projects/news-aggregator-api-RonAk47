const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const config = require('../config');

// Snapshot of an article at the moment it's marked read/favorite (no
// persisted articles collection exists to look it up later).
// `id: false` disables Mongoose's automatic `id` virtual so it doesn't
// shadow our own real `id` path.
const articleSnapshotSchema = new mongoose.Schema(
    {
        id: { type: String, required: true },
        title: { type: String, default: '' },
        description: { type: String, default: '' },
        url: { type: String, default: '' },
        imageUrl: { type: String, default: '' },
        publishedAt: { type: String, default: null },
        source: { type: String, default: '' }
    },
    { _id: false, id: false }
);

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true,
            select: false
        },
        preferences: {
            type: [String],
            default: []
        },
        readArticles: {
            type: [articleSnapshotSchema],
            default: []
        },
        favoriteArticles: {
            type: [articleSnapshotSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

// Enforces hashing at the schema level so a future write path can't skip it.
userSchema.pre('save', async function hashPassword(next) {
    if (!this.isModified('password')) {
        return next();
    }

    this.password = await bcrypt.hash(this.password, config.bcryptSaltRounds);
    next();
});

module.exports = mongoose.model('User', userSchema);
