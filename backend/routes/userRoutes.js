const express = require('express');
const {
  registerUser,
  getUserById,
  validatePhoneForLogin,
  verifyStaticOTP,
  getUserByPhone,
  updateUser,
  deleteUser
} = require('../controllers/userController');

const router = express.Router();

// User registration and authentication
router.post('/register', registerUser);
router.post('/phone-login', validatePhoneForLogin);
router.post('/verify-otp', verifyStaticOTP);

// User data retrieval
router.get('/phone/:phone', getUserByPhone);  // This fixes your 404 error
router.get('/:id', getUserById);

// User profile management
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;