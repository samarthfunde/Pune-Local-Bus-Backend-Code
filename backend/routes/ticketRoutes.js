


const express = require('express');
const {
  createTicket,
  getUserTickets,
  getUserActiveTickets,
  getUserExpiredTickets,
  getUserTicketStats,
  getTicketById
} = require('../controllers/ticketController');

const router = express.Router();

// Create new ticket (after payment)
router.post('/create', createTicket);

// Get all tickets for a user with pagination
router.get('/user/:userId', getUserTickets);

// Get active tickets for a user (FIXED)
router.get('/user/:userId/active', getUserActiveTickets);

// Get expired tickets for a user (NEW)
router.get('/user/:userId/expired', getUserExpiredTickets);

// Get ticket statistics for a user (NEW)
router.get('/user/:userId/stats', getUserTicketStats);

// Get single ticket by ticket ID
router.get('/:ticketId', getTicketById);

module.exports = router;