const express = require('express');
const usersController = require('../controllers/users.controller');
const {
    validateSignup,
    validateLogin,
    validatePreferencesUpdate
} = require('../middleware/validate.middleware');
const asyncHandler = require('../middleware/async-handler.middleware');
const { requireAuth } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/register', validateSignup, asyncHandler(usersController.signup));
router.post('/signup', validateSignup, asyncHandler(usersController.signup));
router.post('/login', validateLogin, asyncHandler(usersController.login));
router.get(
    '/preferences',
    requireAuth,
    asyncHandler(usersController.getPreferences)
);
router.put(
    '/preferences',
    requireAuth,
    validatePreferencesUpdate,
    asyncHandler(usersController.updatePreferences)
);

module.exports = router;
