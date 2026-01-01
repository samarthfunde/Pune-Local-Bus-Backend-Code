// const mongoose = require('mongoose');

// const ticketSchema = new mongoose.Schema({
//   ticketId: {
//     type: String,
//     required: true,
//     unique: true
//   },
//   userId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'User',
//     required: true
//   },
//   fromPlace: {
//     type: String,
//     required: true
//   },
//   toPlace: {
//     type: String,
//     required: true
//   },
//   totalDistance: {
//     type: Number,
//     required: true
//   },
//   totalFare: {
//     type: Number,
//     required: true
//   },
//   paymentId: {
//     type: String,
//     required: true
//   },
//   paymentMethod: {
//     type: String,
//     required: true,
//     enum: ['PhonePe', 'GPay', 'Paytm', 'Cash', 'Card']
//   },
//   status: {
//     type: String,
//     enum: ['Active', 'Used', 'Expired', 'Cancelled'],
//     default: 'Active'
//   },
//   bookingDate: {
//     type: Date,
//     default: Date.now
//   },
//   validUntil: {
//     type: Date,
//     required: true
//   }
// }, { timestamps: true });

// // Instance method to check if ticket is expired
// ticketSchema.methods.isExpired = function() {
//   return new Date() > this.validUntil;
// };

// // Instance method to get remaining time in minutes
// ticketSchema.methods.getRemainingTime = function() {
//   const now = new Date();
//   const remaining = this.validUntil - now;
//   return remaining > 0 ? Math.ceil(remaining / (1000 * 60)) : 0; // Return minutes
// };

// // Static method to update expired tickets
// ticketSchema.statics.updateExpiredTickets = async function() {
//   const now = new Date();
//   const result = await this.updateMany(
//     { 
//       validUntil: { $lte: now }, 
//       status: 'Active' 
//     },
//     { 
//       $set: { status: 'Expired' } 
//     }
//   );
//   return result;
// };

// // Check if model already exists to prevent OverwriteModelError
// module.exports = mongoose.models.Ticket || mongoose.model('Ticket', ticketSchema);



const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  ticketId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fromPlace: {
    type: String,
    required: true
  },
  toPlace: {
    type: String,
    required: true
  },
  totalDistance: {
    type: Number,
    required: true
  },
  totalFare: {
    type: Number,
    required: true
  },
  paymentId: {
    type: String,
    required: true
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['PhonePe', 'GPay', 'Paytm', 'Cash', 'Card']
  },
  status: {
    type: String,
    enum: ['Active', 'Used', 'Expired', 'Cancelled'],
    default: 'Active'
  },
  bookingDate: {
    type: Date,
    default: Date.now
  },
  validUntil: {
    type: Date,
    required: true
  }
}, { 
  timestamps: true 
});

// Instance method to check if ticket is expired
ticketSchema.methods.isExpired = function() {
  return new Date() > this.validUntil;
};

// Instance method to get remaining time in minutes
ticketSchema.methods.getRemainingTime = function() {
  const now = new Date();
  const remaining = this.validUntil - now;
  return remaining > 0 ? Math.ceil(remaining / (1000 * 60)) : 0; // Return minutes
};

// Static method to update expired tickets (FIXED)
ticketSchema.statics.updateExpiredTickets = async function() {
  const now = new Date();
  console.log('Updating expired tickets at:', now);
  
  try {
    const result = await this.updateMany(
      {
        validUntil: { $lte: now },
        status: 'Active'
      },
      {
        $set: { status: 'Expired' }
      }
    );
    
    console.log(`Updated ${result.modifiedCount} expired tickets`);
    return result;
  } catch (error) {
    console.error('Error updating expired tickets:', error);
    throw error;
  }
};

// Index for better query performance
ticketSchema.index({ userId: 1, status: 1 });
ticketSchema.index({ userId: 1, validUntil: 1 });
ticketSchema.index({ ticketId: 1 });

// Pre-save middleware to ensure validUntil is set properly
ticketSchema.pre('save', function(next) {
  // If this is a new ticket and validUntil is not set, calculate it
  if (this.isNew && !this.validUntil) {
    const validityMinutes = Math.round(this.totalDistance * 4);
    this.validUntil = new Date(Date.now() + (validityMinutes * 60 * 1000));
  }
  next();
});

// Check if model already exists to prevent OverwriteModelError
module.exports = mongoose.models.Ticket || mongoose.model('Ticket', ticketSchema);