const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  ticketId: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    required: true,
    enum: ['feedback', 'complaint']
  },
  userId: {
    type: String,
    required: true
  },
  userName: {
    type: String,
    required: true,
    trim: true
  },
  userEmail: {
    type: String,
    trim: true,
    default: ''
  },
  userPhone: {
    type: String,
    trim: true,
    default: ''
  },
  category: {
    type: String,
    required: true,
    enum: [
      // Feedback categories
      'Service Quality',
      'App Experience', 
      'Driver Behavior',
      'Bus Condition',
      'Route Suggestion',
      'General Feedback',
      // Complaint categories
      'Bus Service',
      'Driver Issues',
      'App Problems',
      'Payment Issues',
      'Route Problems',
      'Safety Concerns'
    ]
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: function() {
      return this.type === 'complaint' ? 'Medium' : undefined;
    }
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    validate: {
      validator: function(v) {
        // Rating is only required for feedback type
        if (this.type === 'feedback') {
          return v >= 1 && v <= 5;
        }
        return true;
      },
      message: 'Rating must be between 1 and 5 for feedback'
    }
  },
  busNumber: {
    type: String,
    trim: true,
    default: ''
  },
  route: {
    type: String,
    trim: true,
    default: ''
  },
  driverName: {
    type: String,
    trim: true,
    default: ''
  },
  platform: {
    type: String,
    enum: ['mobile_app', 'web', 'call_center'],
    default: 'mobile_app'
  },
  status: {
    type: String,
    enum: ['submitted', 'pending', 'in_progress', 'resolved', 'closed'],
    default: function() {
      return this.type === 'feedback' ? 'submitted' : 'pending';
    }
  },
  assignedTo: {
    type: String,
    default: ''
  },
  resolution: {
    type: String,
    default: ''
  },
  resolvedAt: {
    type: Date
  },
  adminNotes: [{
    note: String,
    addedBy: String,
    addedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Static methods for analytics
feedbackSchema.statics.getStatistics = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        avgRating: { $avg: '$rating' }
      }
    }
  ]);
  
  const total = await this.countDocuments();
  const feedbackCount = stats.find(s => s._id === 'feedback')?.count || 0;
  const complaintCount = stats.find(s => s._id === 'complaint')?.count || 0;
  const avgRating = stats.find(s => s._id === 'feedback')?.avgRating || 0;
  
  return {
    total,
    feedback: feedbackCount,
    complaints: complaintCount,
    averageRating: Math.round(avgRating * 10) / 10
  };
};

feedbackSchema.statics.getStatusCount = async function() {
  return await this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
};

feedbackSchema.statics.findPendingComplaints = function() {
  return this.find({ 
    type: 'complaint', 
    status: { $in: ['pending', 'in_progress'] } 
  }).sort({ createdAt: -1 });
};

// Indexes for better performance
feedbackSchema.index({ ticketId: 1 });
feedbackSchema.index({ userId: 1 });
feedbackSchema.index({ type: 1, status: 1 });
feedbackSchema.index({ createdAt: -1 });
feedbackSchema.index({ priority: 1, status: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);