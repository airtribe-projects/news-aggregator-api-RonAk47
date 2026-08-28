const usersService = require('../services/users.service');

async function signup(req, res) {
    const user = await usersService.signup(req.body);
    return res.status(200).json({
        message: 'User registered successfully',
        user
    });
}

async function login(req, res) {
    const result = await usersService.login(req.body);
    return res.status(200).json(result);
}

async function getPreferences(req, res) {
    const preferences = await usersService.getPreferences(req.user.id);
    return res.status(200).json({ preferences });
}

async function updatePreferences(req, res) {
    const preferences = await usersService.updatePreferences(
        req.user.id,
        req.body.preferences
    );
    return res.status(200).json({
        message: 'Preferences updated successfully',
        preferences
    });
}

module.exports = {
    signup,
    login,
    getPreferences,
    updatePreferences
};
