// const mongoose = require('mongoose');

// const passSchema = new mongoose.Schema({
//   passId: {
//     type: String,
//     required: true,
//     unique: true
//   },
//   userId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'User',
//     required: true
//   },
//   userName: {
//     type: String,
//     required: true
//   },
//   userPhone: {
//     type: String,
//     required: true
//   },
//   passType: {
//     type: String,
//     required: true,
//     enum: [
//       'PMC Pass',
//       'PCMC Pass', 
//       'Student Monthly Pass',
//       'General Monthly Pass',
//       'Senior Citizen Pass',
//       'Women Special Pass'
//     ]
//   },
//   duration: {
//     type: String,
//     required: true
//   },
//   price: {
//     type: Number,
//     required: true
//   },
//   validFrom: {
//     type: Date,
//     default: Date.now
//   },
//   validTill: {
//     type: Date
//     // Will be calculated in pre-save middleware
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
//     enum: ['Active', 'Expired', 'Cancelled'],
//     default: 'Active'
//   },
//   purchaseTime: {
//     type: Date,
//     default: Date.now
//   }
// }, { 
//   timestamps: true 
// });

// // Pre-save middleware to set validTill based on duration
// passSchema.pre('save', function(next) {
//   // Only calculate validTill for new documents or when validTill is not set
//   if ((this.isNew || !this.validTill) && this.duration) {
//     const validFrom = this.validFrom || new Date();
//     let validTill = new Date(validFrom);
    
//     console.log('Calculating validTill for duration:', this.duration);
    
//     // Calculate validTill based on duration - improved logic
//     const durationLower = this.duration.toLowerCase().trim();
    
//     if (durationLower.includes('daily') || durationLower.includes('day') || durationLower === '1 day') {
//       validTill.setDate(validTill.getDate() + 1);
//     } else if (durationLower.includes('weekly') || durationLower.includes('week') || durationLower === '1 week') {
//       validTill.setDate(validTill.getDate() + 7);
//     } else if (durationLower.includes('1 month') || durationLower === 'monthly' || durationLower === '1month') {
//       validTill.setMonth(validTill.getMonth() + 1);
//     } else if (durationLower.includes('3 month') || durationLower.includes('quarterly')) {
//       validTill.setMonth(validTill.getMonth() + 3);
//     } else if (durationLower.includes('6 month') || durationLower.includes('half yearly')) {
//       validTill.setMonth(validTill.getMonth() + 6);
//     } else if (durationLower.includes('1 year') || durationLower.includes('yearly') || durationLower.includes('annual')) {
//       validTill.setFullYear(validTill.getFullYear() + 1);
//     } else {
//       // Try to extract number from duration string
//       const numberMatch = durationLower.match(/(\d+)/);
//       if (numberMatch) {
//         const num = parseInt(numberMatch[1]);
//         if (durationLower.includes('day')) {
//           validTill.setDate(validTill.getDate() + num);
//         } else if (durationLower.includes('week')) {
//           validTill.setDate(validTill.getDate() + (num * 7));
//         } else if (durationLower.includes('month')) {
//           validTill.setMonth(validTill.getMonth() + num);
//         } else if (durationLower.includes('year')) {
//           validTill.setFullYear(validTill.getFullYear() + num);
//         } else {
//           // Default to 1 month if format is not recognized
//           console.warn('Unrecognized duration format, defaulting to 1 month:', this.duration);
//           validTill.setMonth(validTill.getMonth() + 1);
//         }
//       } else {
//         // Default to 1 month if no number found
//         console.warn('No number found in duration, defaulting to 1 month:', this.duration);
//         validTill.setMonth(validTill.getMonth() + 1);
//       }
//     }
    
//     // Set to end of day (23:59:59.999)
//     validTill.setHours(23, 59, 59, 999);
//     this.validTill = validTill;
    
//     console.log('Set validTill to:', validTill);
//   }
//   next();
// });

// // Instance method to check if pass is expired
// passSchema.methods.isExpired = function() {
//   const now = new Date();
//   const validTillEndOfDay = new Date(this.validTill);
//   validTillEndOfDay.setHours(23, 59, 59, 999);
//   return now > validTillEndOfDay;
// };

// // Instance method to get remaining time
// passSchema.methods.getRemainingTime = function() {
//   const now = new Date();
//   const validTillEndOfDay = new Date(this.validTill);
//   validTillEndOfDay.setHours(23, 59, 59, 999);
  
//   const remaining = validTillEndOfDay - now;
//   if (remaining <= 0) return 'EXPIRED';
  
//   const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
//   const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
//   const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
  
//   if (days > 0) {
//     return `${days}d ${hours}h ${minutes}m`;
//   } else if (hours > 0) {
//     return `${hours}h ${minutes}m`;
//   } else {
//     return `${minutes}m`;
//   }
// };

// // Static method to update expired passes
// passSchema.statics.updateExpiredPasses = async function() {
//   const now = new Date();
//   console.log('Updating expired passes at:', now);
  
//   try {
//     const result = await this.updateMany(
//       {
//         validTill: { $lt: now },
//         status: 'Active'
//       },
//       {
//         $set: { status: 'Expired' }
//       }
//     );
    
//     console.log(`Updated ${result.modifiedCount} expired passes`);
//     return result;
//   } catch (error) {
//     console.error('Error updating expired passes:', error);
//     throw error;
//   }
// };

// // Index for better query performance
// passSchema.index({ userId: 1, status: 1 });
// passSchema.index({ userId: 1, validTill: 1 });
// passSchema.index({ passId: 1 });

// module.exports = mongoose.models.Pass || mongoose.model('Pass', passSchema);



const mongoose = require('mongoose');

const passSchema = new mongoose.Schema({
  passId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userName: {
    type: String,
    required: true
  },
  userPhone: {
    type: String,
    required: true
  },
  passType: {
    type: String,
    required: true,
    enum: [
      'PMC Pass',
      'PCMC Pass', 
      'Student Monthly Pass',
      'General Monthly Pass',
      'Senior Citizen Pass',
      'Women Special Pass'
    ]
  },
  duration: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  validFrom: {
    type: Date,
    default: Date.now
  },
  validTill: {
    type: Date
    // Will be calculated in pre-save middleware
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
    enum: ['Active', 'Expired', 'Cancelled'],
    default: 'Active'
  },
  purchaseTime: {
    type: Date,
    default: Date.now
  }
}, { 
  timestamps: true 
});

// Pre-save middleware to set validTill based on duration
passSchema.pre('save', function(next) {
  // Only calculate validTill for new documents or when validTill is not set
  if ((this.isNew || !this.validTill) && this.duration) {
    const validFrom = this.validFrom || new Date();
    let validTill = new Date(validFrom);
    
    console.log('Calculating validTill for duration:', this.duration);
    console.log('Valid from:', validFrom);
    
    // Calculate validTill based on duration - FIXED LOGIC FOR DAILY PASSES
    const durationLower = this.duration.toLowerCase().trim();
    
    if (durationLower.includes('daily') || durationLower.includes('day') || durationLower === '1 day') {
      // FOR DAILY PASSES: Set to 11:59:59 PM of the SAME DAY (not next day)
      validTill = new Date(validFrom.getFullYear(), validFrom.getMonth(), validFrom.getDate(), 23, 59, 59, 999);
    } else if (durationLower.includes('weekly') || durationLower.includes('week') || durationLower === '1 week') {
      validTill.setDate(validTill.getDate() + 7);
      validTill.setHours(23, 59, 59, 999);
    } else if (durationLower.includes('1 month') || durationLower === 'monthly' || durationLower === '1month') {
      validTill.setMonth(validTill.getMonth() + 1);
      validTill.setHours(23, 59, 59, 999);
    } else if (durationLower.includes('3 month') || durationLower.includes('quarterly')) {
      validTill.setMonth(validTill.getMonth() + 3);
      validTill.setHours(23, 59, 59, 999);
    } else if (durationLower.includes('6 month') || durationLower.includes('half yearly')) {
      validTill.setMonth(validTill.getMonth() + 6);
      validTill.setHours(23, 59, 59, 999);
    } else if (durationLower.includes('1 year') || durationLower.includes('yearly') || durationLower.includes('annual')) {
      validTill.setFullYear(validTill.getFullYear() + 1);
      validTill.setHours(23, 59, 59, 999);
    } else {
      // Try to extract number from duration string
      const numberMatch = durationLower.match(/(\d+)/);
      if (numberMatch) {
        const num = parseInt(numberMatch[1]);
        if (durationLower.includes('day')) {
          if (num === 1) {
            // For 1 day: same day till 11:59:59 PM
            validTill = new Date(validFrom.getFullYear(), validFrom.getMonth(), validFrom.getDate(), 23, 59, 59, 999);
          } else {
            // For multiple days: add days and set to 11:59:59 PM
            validTill.setDate(validTill.getDate() + (num - 1));
            validTill.setHours(23, 59, 59, 999);
          }
        } else if (durationLower.includes('week')) {
          validTill.setDate(validTill.getDate() + (num * 7));
          validTill.setHours(23, 59, 59, 999);
        } else if (durationLower.includes('month')) {
          validTill.setMonth(validTill.getMonth() + num);
          validTill.setHours(23, 59, 59, 999);
        } else if (durationLower.includes('year')) {
          validTill.setFullYear(validTill.getFullYear() + num);
          validTill.setHours(23, 59, 59, 999);
        } else {
          // Default to 1 month if format is not recognized
          console.warn('Unrecognized duration format, defaulting to 1 month:', this.duration);
          validTill.setMonth(validTill.getMonth() + 1);
          validTill.setHours(23, 59, 59, 999);
        }
      } else {
        // Default to 1 month if no number found
        console.warn('No number found in duration, defaulting to 1 month:', this.duration);
        validTill.setMonth(validTill.getMonth() + 1);
        validTill.setHours(23, 59, 59, 999);
      }
    }
    
    this.validTill = validTill;
    
    console.log('Set validTill to:', validTill);
    console.log('Is same day expiry?', validTill.toDateString() === validFrom.toDateString());
  }
  next();
});

// Instance method to check if pass is expired
passSchema.methods.isExpired = function() {
  const now = new Date();
  return now > this.validTill;
};

// Instance method to get remaining time - FIXED FOR ACCURATE CALCULATION
passSchema.methods.getRemainingTime = function() {
  const now = new Date();
  const remaining = this.validTill - now;
  
  if (remaining <= 0) return 'EXPIRED';
  
  const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
  const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
  
  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  } else if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
};

// Static method to update expired passes
passSchema.statics.updateExpiredPasses = async function() {
  const now = new Date();
  console.log('Updating expired passes at:', now);
  
  try {
    const result = await this.updateMany(
      {
        validTill: { $lt: now },
        status: 'Active'
      },
      {
        $set: { status: 'Expired' }
      }
    );
    
    console.log(`Updated ${result.modifiedCount} expired passes`);
    return result;
  } catch (error) {
    console.error('Error updating expired passes:', error);
    throw error;
  }
};

// Index for better query performance
passSchema.index({ userId: 1, status: 1 });
passSchema.index({ userId: 1, validTill: 1 });
passSchema.index({ passId: 1 });

module.exports = mongoose.models.Pass || mongoose.model('Pass', passSchema);