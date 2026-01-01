const Feedback = require('../models/feedbackModel');
const { generateTicketId, getEstimatedResolution, sanitizeText, getPaginationMeta } = require('../utils/helper');

// Submit feedback
const submitFeedback = async (req, res) => {
  try {
    const {
      type,
      userId,
      userName,
      userEmail,
      userPhone,
      category,
      subject,
      message,
      rating,
      busNumber,
      route,
      driverName,
      platform
    } = req.body;

    console.log('Received feedback submission:', { type, userId, userName, category, subject });

    // Validation
    if (!type || !userId || !userName || !category || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields (type, userId, userName, category, subject, message)'
      });
    }

    // Validate type
    if (!['feedback', 'complaint'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Type must be either "feedback" or "complaint"'
      });
    }

    // Validate message length based on type
    if (type === 'feedback' && message.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Feedback message must be at least 10 characters long'
      });
    }

    if (type === 'complaint' && message.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Complaint message must be at least 20 characters long'
      });
    }

    // Validate rating for feedback
    if (type === 'feedback' && rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    // Generate unique ticket ID
    const ticketId = generateTicketId(type);

    // Create feedback/complaint
    const feedbackData = new Feedback({
      ticketId,
      type,
      userId,
      userName: sanitizeText(userName),
      userEmail: sanitizeText(userEmail) || '',
      userPhone: sanitizeText(userPhone) || '',
      category,
      subject: sanitizeText(subject),
      message: sanitizeText(message),
      rating: type === 'feedback' ? (rating || 5) : undefined,
      busNumber: sanitizeText(busNumber) || '',
      route: sanitizeText(route) || '',
      driverName: sanitizeText(driverName) || '',
      platform: platform || 'mobile_app',
      status: type === 'feedback' ? 'submitted' : 'pending'
    });

    const savedFeedback = await feedbackData.save();

    console.log('Feedback saved successfully:', savedFeedback.ticketId);

    // Prepare response data
    const responseData = {
      success: true,
      message: type === 'feedback' 
        ? 'Feedback submitted successfully!' 
        : 'Complaint registered successfully!',
      data: {
        ticketId: savedFeedback.ticketId,
        type: savedFeedback.type,
        status: savedFeedback.status,
        submittedAt: savedFeedback.createdAt,
        category: savedFeedback.category,
        priority: savedFeedback.priority || 'N/A'
      }
    };

    res.status(201).json(responseData);

  } catch (error) {
    console.error('Submit feedback error:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate submission detected. Please try again.'
      });
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while submitting. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Submit complaint (separate endpoint for clarity)
const submitComplaint = async (req, res) => {
  try {
    const {
      userId,
      userName,
      userEmail,
      userPhone,
      category,
      priority,
      subject,
      message,
      busNumber,
      route,
      driverName,
      platform
    } = req.body;

    console.log('Received complaint submission:', { userId, userName, category, priority });

    // Validation
    if (!userId || !userName || !category || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Validate message length
    if (message.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Complaint description must be at least 20 characters long'
      });
    }

    // Validate priority
    const validPriorities = ['Low', 'Medium', 'High', 'Urgent'];
    const complaintPriority = priority || 'Medium';
    if (!validPriorities.includes(complaintPriority)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid priority level'
      });
    }

    // Generate unique ticket ID
    const ticketId = generateTicketId('complaint');

    // Create complaint
    const complaintData = new Feedback({
      ticketId,
      type: 'complaint',
      userId,
      userName: sanitizeText(userName),
      userEmail: sanitizeText(userEmail) || '',
      userPhone: sanitizeText(userPhone) || '',
      category,
      priority: complaintPriority,
      subject: sanitizeText(subject),
      message: sanitizeText(message),
      busNumber: sanitizeText(busNumber) || '',
      route: sanitizeText(route) || '',
      driverName: sanitizeText(driverName) || '',
      platform: platform || 'mobile_app',
      status: 'pending'
    });

    const savedComplaint = await complaintData.save();

    console.log('Complaint saved successfully:', savedComplaint.ticketId);

    res.status(201).json({
      success: true,
      message: 'Complaint registered successfully!',
      data: {
        ticketId: savedComplaint.ticketId,
        priority: savedComplaint.priority,
        status: savedComplaint.status,
        submittedAt: savedComplaint.createdAt,
        category: savedComplaint.category,
        estimatedResolution: getEstimatedResolution(complaintPriority)
      }
    });

  } catch (error) {
    console.error('Submit complaint error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while submitting complaint. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get user's feedback and complaints
const getUserFeedback = async (req, res) => {
  try {
    const { userId } = req.params;
    const { type, status, limit = 20, page = 1 } = req.query;

    console.log(`Fetching feedback for user: ${userId}`);

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    // Build query
    let query = { userId };
    if (type && ['feedback', 'complaint'].includes(type)) {
      query.type = type;
    }
    if (status) {
      query.status = status;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get feedback/complaints
    const items = await Feedback.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .select('-__v');

    // Get total count
    const total = await Feedback.countDocuments(query);

    const paginationMeta = getPaginationMeta(page, limit, total);

    console.log(`Found ${items.length} items for user ${userId}`);

    res.status(200).json({
      success: true,
      data: {
        items,
        pagination: paginationMeta
      }
    });

  } catch (error) {
    console.error('Get user feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching feedback'
    });
  }
};

// Get feedback by ticket ID
const getFeedbackByTicketId = async (req, res) => {
  try {
    const { ticketId } = req.params;

    console.log(`Fetching feedback by ticket ID: ${ticketId}`);

    if (!ticketId) {
      return res.status(400).json({
        success: false,
        message: 'Ticket ID is required'
      });
    }

    const feedback = await Feedback.findOne({ ticketId }).select('-__v');

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    console.log(`Feedback found: ${feedback.ticketId}, Type: ${feedback.type}, Status: ${feedback.status}`);

    res.status(200).json({
      success: true,
      data: feedback
    });

  } catch (error) {
    console.error('Get feedback by ticket ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching ticket'
    });
  }
};

// Get feedback statistics (for admin)
const getFeedbackStats = async (req, res) => {
  try {
    console.log('Fetching feedback statistics...');

    const [stats, statusStats, recentFeedback, pendingComplaints] = await Promise.all([
      Feedback.getStatistics(),
      Feedback.getStatusCount(),
      Feedback.find({ type: 'feedback' })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('ticketId userName category rating createdAt'),
      Feedback.findPendingComplaints()
        .limit(10)
        .select('ticketId userName category priority createdAt')
    ]);

    const urgentComplaints = pendingComplaints.filter(c => c.priority === 'Urgent').length;

    console.log(`Statistics fetched - Total: ${stats.total}, Pending Complaints: ${pendingComplaints.length}, Urgent: ${urgentComplaints}`);

    res.status(200).json({
      success: true,
      data: {
        statistics: stats,
        statusDistribution: statusStats,
        recentFeedback,
        pendingComplaints: pendingComplaints.length,
        urgentComplaints
      }
    });

  } catch (error) {
    console.error('Get feedback stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics'
    });
  }
};

module.exports = {
  submitFeedback,
  submitComplaint,
  getUserFeedback,
  getFeedbackByTicketId,
  getFeedbackStats
};