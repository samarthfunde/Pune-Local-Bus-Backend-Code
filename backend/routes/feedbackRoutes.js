// Add this to your feedbackRoutes.js for debugging
const express = require('express');
const {
  submitFeedback,
  submitComplaint,
  getUserFeedback,
  getFeedbackByTicketId,
  getFeedbackStats
} = require('../controllers/feedbackController');

const router = express.Router();

// Add debug middleware to log all requests to this router
router.use((req, res, next) => {
  console.log('🔍 Feedback Router - Request Details:');
  console.log(`Method: ${req.method}`);
  console.log(`Original URL: ${req.originalUrl}`);
  console.log(`Base URL: ${req.baseUrl}`);
  console.log(`Path: ${req.path}`);
  console.log(`Body:`, req.body);
  console.log('---');
  next();
});

// Submit feedback (matches your Flutter app endpoint)
router.post('/submit', submitFeedback);

// Submit complaint (separate endpoint for better organization)
router.post('/complaints/submit', submitComplaint);

// Alternative complaint endpoint (in case your Flutter app is calling this)
router.post('/complaint/submit', submitComplaint);

// Get user's feedback and complaints
router.get('/user/:userId', getUserFeedback);

// Get specific feedback by ticket ID
router.get('/ticket/:ticketId', getFeedbackByTicketId);

// Get feedback statistics (for admin dashboard)
router.get('/stats', getFeedbackStats);

// Health check for feedback service
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Feedback service is running',
    endpoints: {
      submit: 'POST /api/feedback/submit',
      submitComplaint: 'POST /api/feedback/complaints/submit',
      submitComplaintAlt: 'POST /api/feedback/complaint/submit',
      userFeedback: 'GET /api/feedback/user/:userId',
      ticketDetails: 'GET /api/feedback/ticket/:ticketId',
      statistics: 'GET /api/feedback/stats'
    }
  });
});

// Catch-all route for debugging
router.use('*', (req, res) => {
  console.log('🚨 Unmatched route in feedback router:');
  console.log(`Method: ${req.method}`);
  console.log(`Original URL: ${req.originalUrl}`);
  console.log(`Path: ${req.path}`);
  
  res.status(404).json({
    success: false,
    message: `Route not found in feedback router: ${req.method} ${req.originalUrl}`,
    availableRoutes: [
      'POST /api/feedback/submit',
      'POST /api/feedback/complaints/submit',
      'POST /api/feedback/complaint/submit',
      'GET /api/feedback/user/:userId',
      'GET /api/feedback/ticket/:ticketId',
      'GET /api/feedback/stats',
      'GET /api/feedback/health'
    ]
  });
});

module.exports = router;