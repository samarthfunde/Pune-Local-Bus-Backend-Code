const express = require('express');
const {
  createPass,
  getUserPasses,
  getUserActivePasses,
  getUserExpiredPasses,
  getUserPassStats,
  getPassById
} = require('../controllers/passController');

const router = express.Router();

// Create new pass (after payment)
router.post('/create', createPass);

// Get all passes for a user with pagination
router.get('/user/:userId', getUserPasses);

// Get active passes for a user
router.get('/user/:userId/active', getUserActivePasses);

// Get expired passes for a user
router.get('/user/:userId/expired', getUserExpiredPasses);

// Get pass statistics for a user
router.get('/user/:userId/stats', getUserPassStats);

// Get single pass by pass ID
router.get('/:passId', getPassById);

module.exports = router;