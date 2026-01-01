


const User = require('../models/userModel');
const bcrypt = require('bcryptjs');

// Register a new user
const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, adharNumber } = req.body;

    // Validation
    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { phone }] 
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email or phone'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const user = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      adharNumber: adharNumber || '',
      isVerified: false
    });

    await user.save();

    // Return user without password
    const { password: _, ...userWithoutPassword } = user.toObject();

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: userWithoutPassword
    });

  } catch (error) {
    console.error('Register user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: error.message
    });
  }
};

// Validate phone number for login
const validatePhoneForLogin = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required'
      });
    }

    // Use the static method from the model
    const user = await User.findByPhone(phone);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Phone number not registered. Please sign up first.'
      });
    }

    // Return user data without password
    const { password, ...userWithoutPassword } = user.toObject();

    res.status(200).json({
      success: true,
      message: 'Phone number validated successfully',
      user: userWithoutPassword
    });

  } catch (error) {
    console.error('Validate phone error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during phone validation'
    });
  }
};

// Get user by phone number (for GET requests)
const getUserByPhone = async (req, res) => {
  try {
    const { phone } = req.params;
    
    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required'
      });
    }

    // Use the static method from the model
    const user = await User.findByPhone(phone);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found with this phone number'
      });
    }

    // Return user data without password
    const { password, ...userWithoutPassword } = user.toObject();
    
    res.status(200).json({
      success: true,
      user: userWithoutPassword
    });
    
  } catch (error) {
    console.error('Get user by phone error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user'
    });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Return user without password
    const { password, ...userWithoutPassword } = user.toObject();

    res.status(200).json({
      success: true,
      user: userWithoutPassword
    });

  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user'
    });
  }
};

// Verify static OTP (for your current implementation)
const verifyStaticOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Phone number and OTP are required'
      });
    }

    // Generate static OTP based on phone number (same logic as Flutter)
    const generateStaticOTP = (phoneNumber) => {
      const digits = phoneNumber.replace(/\D/g, '');
      if (digits.length >= 6) {
        return digits.substring(digits.length - 6);
      } else {
        // Fix: Use padStart instead of padLeft
        return digits.padStart(6, '0');
      }
    };

    const expectedOTP = generateStaticOTP(phone);

    if (otp !== expectedOTP) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    // Find and update user verification status
    const user = await User.findOneAndUpdate(
      { phone: phone },
      { isVerified: true },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Return user without password
    const { password, ...userWithoutPassword } = user.toObject();

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      user: userWithoutPassword
    });

  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during OTP verification'
    });
  }
};

// Update user profile
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, adharNumber } = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { name, email, adharNumber },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Return user without password
    const { password, ...userWithoutPassword } = user.toObject();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: userWithoutPassword
    });

  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during profile update'
    });
  }
};

// Delete user account
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Account deleted successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during account deletion'
    });
  }
};

module.exports = {
  registerUser,
  validatePhoneForLogin,
  getUserByPhone,
  getUserById,
  verifyStaticOTP,
  updateUser,
  deleteUser
};