

// const express = require('express');
// const dotenv = require('dotenv');
// const connectDB = require('./config/db');
// const cors = require('cors');

// dotenv.config();
// connectDB();

// const app = express();

// // Middleware
// app.use(cors());
// app.use(express.json({ limit: '10mb' }));
// app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// // Enhanced request logging middleware
// app.use((req, res, next) => {
//   console.log('\n🌐 Incoming Request:');
//   console.log(`Method: ${req.method}`);
//   console.log(`URL: ${req.originalUrl}`);
//   console.log(`Path: ${req.path}`);
//   console.log(`Headers:`, req.headers);
//   if (req.body && Object.keys(req.body).length > 0) {
//     console.log(`Body:`, req.body);
//   }
//   console.log(`Timestamp: ${new Date().toISOString()}`);
//   console.log('---');
//   next();
// });

// // Routes
// app.use('/api/users', require('./routes/userRoutes'));
// app.use('/api/tickets', require('./routes/ticketRoutes'));
// app.use('/api/passes', require('./routes/passRoutes'));
// app.use('/api/feedback', require('./routes/feedbackRoutes'));

// // Test endpoint to check if complaint submission works
// app.post('/api/test/complaint', (req, res) => {
//   console.log('🧪 Test complaint endpoint hit!');
//   console.log('Body:', req.body);
  
//   res.status(200).json({
//     success: true,
//     message: 'Test complaint endpoint working',
//     receivedData: req.body,
//     timestamp: new Date().toISOString()
//   });
// });

// // Alternative complaint endpoints (in case Flutter is calling different URLs)
// app.post('/api/complaint/submit', require('./controllers/feedbackController').submitComplaint);
// app.post('/api/complaints/submit', require('./controllers/feedbackController').submitComplaint);

// // Health check endpoint
// app.get('/api/health', (req, res) => {
//   res.status(200).json({
//     success: true,
//     message: 'PMPML Ticket Booking API is running',
//     timestamp: new Date().toISOString(),
//     routes: {
//       users: '/api/users',
//       tickets: '/api/tickets',
//       passes: '/api/passes',
//       feedback: '/api/feedback',
//       testComplaint: '/api/test/complaint'
//     },
//     version: '1.0.0'
//   });
// });

// // Root endpoint
// app.get('/', (req, res) => {
//   res.status(200).json({
//     success: true,
//     message: 'Welcome to PMPML Ticket Booking API',
//     endpoints: {
//       health: '/api/health',
//       users: '/api/users',
//       tickets: '/api/tickets',
//       passes: '/api/passes',
//       feedback: '/api/feedback',
//       testComplaint: '/api/test/complaint'
//     },
//     documentation: {
//       feedback: {
//         submit: 'POST /api/feedback/submit',
//         submitComplaint: 'POST /api/feedback/complaints/submit',
//         submitComplaintAlt1: 'POST /api/complaint/submit',
//         submitComplaintAlt2: 'POST /api/complaints/submit',
//         testComplaint: 'POST /api/test/complaint',
//         userFeedback: 'GET /api/feedback/user/:userId',
//         ticketDetails: 'GET /api/feedback/ticket/:ticketId',
//         stats: 'GET /api/feedback/stats'
//       }
//     }
//   });
// });

// // Error handling middleware with detailed logging
// app.use((err, req, res, next) => {
//   console.error('❌ Error occurred:', {
//     message: err.message,
//     stack: err.stack,
//     url: req.originalUrl,
//     method: req.method,
//     body: req.body,
//     timestamp: new Date().toISOString()
//   });
  
//   res.status(err.status || 500).json({
//     success: false,
//     message: 'Something went wrong!',
//     error: process.env.NODE_ENV === 'development' ? {
//       message: err.message,
//       stack: err.stack
//     } : 'Internal server error',
//     timestamp: new Date().toISOString()
//   });
// });

// // Enhanced 404 handler
// app.use('*', (req, res) => {
//   console.log('❌ 404 - Route not found:', {
//     method: req.method,
//     url: req.originalUrl,
//     path: req.path,
//     headers: req.headers,
//     body: req.body
//   });
  
//   res.status(404).json({
//     success: false,
//     message: `Route ${req.method} ${req.originalUrl} not found`,
//     receivedUrl: req.originalUrl,
//     receivedMethod: req.method,
//     availableRoutes: {
//       health: 'GET /api/health',
//       users: '/api/users/*',
//       tickets: '/api/tickets/*',
//       passes: '/api/passes/*',
//       feedback: '/api/feedback/*',
//       submitFeedback: 'POST /api/feedback/submit',
//       submitComplaint1: 'POST /api/feedback/complaints/submit',
//       submitComplaint2: 'POST /api/complaint/submit',
//       submitComplaint3: 'POST /api/complaints/submit',
//       testComplaint: 'POST /api/test/complaint'
//     },
//     timestamp: new Date().toISOString()
//   });
// });

// const PORT = process.env.PORT || 5000;

// app.listen(PORT, '0.0.0.0', () => {
//   console.log('\n🚀 PMPML API Server Started Successfully!');
//   console.log('================================================');
//   console.log(`✅ Server running on: http://0.0.0.0:${PORT}`);
//   console.log(`🌐 Root endpoint: http://0.0.0.0:${PORT}/`);
//   console.log(`📱 Health check: http://0.0.0.0:${PORT}/api/health`);
//   console.log('\n📋 Available API Endpoints:');
//   console.log(`👤 Users: http://0.0.0.0:${PORT}/api/users`);
//   console.log(`🎫 Tickets: http://0.0.0.0:${PORT}/api/tickets`);
//   console.log(`🎟️  Passes: http://0.0.0.0:${PORT}/api/passes`);
//   console.log(`💬 Feedback: http://0.0.0.0:${PORT}/api/feedback`);
//   console.log('\n🔥 Complaint Endpoints (Multiple options):');
//   console.log(`🚨 Option 1: POST http://0.0.0.0:${PORT}/api/feedback/complaints/submit`);
//   console.log(`🚨 Option 2: POST http://0.0.0.0:${PORT}/api/complaint/submit`);
//   console.log(`🚨 Option 3: POST http://0.0.0.0:${PORT}/api/complaints/submit`);
//   console.log(`🧪 Test: POST http://0.0.0.0:${PORT}/api/test/complaint`);
//   console.log('\n📝 Other Endpoints:');
//   console.log(`📝 Submit Feedback: POST http://0.0.0.0:${PORT}/api/feedback/submit`);
//   console.log(`📊 Get User Feedback: GET http://0.0.0.0:${PORT}/api/feedback/user/:userId`);
//   console.log(`🎫 Get Ticket Details: GET http://0.0.0.0:${PORT}/api/feedback/ticket/:ticketId`);
//   console.log(`📈 Get Statistics: GET http://0.0.0.0:${PORT}/api/feedback/stats`);
//   console.log('================================================\n');
// });




const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

dotenv.config();

const app = express();

/* =======================
   DATABASE CONNECTION
======================= */
connectDB();

/* =======================
   MIDDLEWARE
======================= */
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/* =======================
   REQUEST LOGGER
======================= */
app.use((req, res, next) => {
  console.log('\n🌐 Incoming Request');
  console.log('Method:', req.method);
  console.log('URL:', req.originalUrl);
  console.log('Body:', req.body);
  next();
});

/* =======================
   ROUTES
======================= */
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/tickets', require('./routes/ticketRoutes'));
app.use('/api/passes', require('./routes/passRoutes'));
app.use('/api/feedback', require('./routes/feedbackRoutes'));

/* =======================
   TEST ENDPOINT
======================= */
app.post('/api/test/complaint', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Test complaint endpoint working',
    data: req.body
  });
});

/* =======================
   ALTERNATE COMPLAINT ROUTES
======================= */
const { submitComplaint } = require('./controllers/feedbackController');
app.post('/api/complaint/submit', submitComplaint);
app.post('/api/complaints/submit', submitComplaint);

/* =======================
   HEALTH CHECK
======================= */
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'PMPML API is running 🚀',
    timestamp: new Date().toISOString()
  });
});

/* =======================
   ROOT
======================= */
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to PMPML Ticket Booking API'
  });
});

/* =======================
   ERROR HANDLER
======================= */
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(500).json({
    success: false,
    message: err.message
  });
});

/* =======================
   404 HANDLER
======================= */
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

/* =======================
   LOCAL SERVER ONLY
======================= */
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running locally on http://localhost:${PORT}`);
  });
}

/* =======================
   EXPORT FOR VERCEL
======================= */
module.exports = app;
