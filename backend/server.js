

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

dotenv.config();

const app = express();

/* =======================
   DATABASE (SAFE FOR VERCEL)
======================= */
let isConnected = false;

const connectDatabase = async () => {
  if (isConnected) return;
  await connectDB();
  isConnected = true;
};

/* =======================
   MIDDLEWARE
======================= */
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/* =======================
   REQUEST LOGGER (SAFE)
======================= */
app.use((req, res, next) => {
  console.log('🌐', req.method, req.originalUrl);
  next();
});

/* =======================
   DB CONNECTION PER REQUEST
======================= */
app.use(async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (err) {
    console.error('❌ DB Connection Error:', err);
    res.status(500).json({ success: false, message: 'Database connection failed' });
  }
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
   COMPLAINT ROUTES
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
