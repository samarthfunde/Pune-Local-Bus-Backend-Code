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

// module.exports = mongoose.model('Ticket', ticketSchema);



const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  adharNumber: {
    type: String,
    trim: true,
    default: ''
  },
  isVerified: {
    type: Boolean,
    default: false
  }
}, { 
  timestamps: true 
});

// Instance method to check if user is verified
userSchema.methods.isUserVerified = function() {
  return this.isVerified;
};

// Static method to find user by phone (with multiple format support)
userSchema.statics.findByPhone = async function(phoneNumber) {
  // Clean phone number (remove any non-digits except +)
  let cleanedPhone = phoneNumber.replace(/[^\d+]/g, '');
  
  // Remove country code if present
  if (cleanedPhone.startsWith('+91')) {
    cleanedPhone = cleanedPhone.substring(3);
  } else if (cleanedPhone.startsWith('91') && cleanedPhone.length === 12) {
    cleanedPhone = cleanedPhone.substring(2);
  }

  // Find user by phone number with multiple format checks
  return await this.findOne({
    $or: [
      { phone: phoneNumber },
      { phone: `+91${cleanedPhone}` },
      { phone: `91${cleanedPhone}` },
      { phone: cleanedPhone },
      { phone: { $regex: cleanedPhone + '$' } }
    ]
  });
};

// Check if model already exists to prevent OverwriteModelError
module.exports = mongoose.models.User || mongoose.model('User', userSchema);