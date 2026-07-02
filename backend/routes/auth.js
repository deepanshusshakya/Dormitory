const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Optional protect middleware for register:
// If there are existing users, we want to make sure only a Super Admin can create accounts.
// If it's the very first user, they can register without credentials.
// Inside the controller, we handle this dynamically. To allow the first registration,
// we must make the route accessible without protect, but if headers containauth, we pass it.
const optionalProtect = async (req, res, next) => {
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        return protect(req, res, next);
    }
    next();
};

router.post('/register', optionalProtect, register);
router.post('/login', login);
router.get('/me', protect, getMe);

module.exports = router;
