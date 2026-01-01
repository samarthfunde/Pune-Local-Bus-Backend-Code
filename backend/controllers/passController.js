const Pass = require('../models/passModel');
const crypto = require('crypto');

// Create a new pass after successful payment
exports.createPass = async (req, res) => {
  try {
    const {
      userId,
      userName,
      userPhone,
      passType,
      duration,
      price,
      paymentId,
      paymentMethod,
      upiPin
    } = req.body;

    console.log('Creating pass with data:', req.body);

    // Validate required fields
    if (!userId || !userName || !userPhone || !passType || !duration || !price || !paymentId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Validate UPI PIN (for demo purposes, correct PIN is 1234)
    if (upiPin !== '1234') {
      return res.status(400).json({
        success: false,
        message: 'Incorrect UPI PIN'
      });
    }

    // Generate unique pass ID
    const passId = `BP${Date.now().toString().substring(7)}`;

    // Create pass
    const newPass = new Pass({
      passId,
      userId,
      userName,
      userPhone,
      passType,
      duration,
      price: Number(price),
      paymentId,
      paymentMethod,
      purchaseTime: new Date().toISOString()
    });

    const savedPass = await newPass.save();

    // Return pass data for frontend
    const responsePass = {
      passId: savedPass.passId,
      userId: savedPass.userId,
      userName: savedPass.userName,
      userPhone: savedPass.userPhone,
      passType: savedPass.passType,
      duration: savedPass.duration,
      price: savedPass.price,
      validFrom: savedPass.validFrom,
      validTill: savedPass.validTill.toISOString().split('T')[0], // Format as YYYY-MM-DD
      paymentId: savedPass.paymentId,
      paymentMethod: savedPass.paymentMethod,
      status: savedPass.status,
      purchaseTime: savedPass.purchaseTime
    };

    res.status(201).json({
      success: true,
      message: 'Pass created successfully',
      passData: responsePass
    });

  } catch (error) {
    console.error('Create pass error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create pass',
      error: error.message
    });
  }
};

// Get user passes with pagination
exports.getUserPasses = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    console.log(`Fetching passes for user: ${userId}`);

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Update expired passes before fetching
    await Pass.updateExpiredPasses();
    
    const passes = await Pass.find({ userId })
      .sort({ purchaseTime: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('passId userName userPhone passType duration price validFrom validTill paymentMethod paymentId purchaseTime status');
      
    const total = await Pass.countDocuments({ userId });

    const responsePasses = passes.map(pass => ({
      passId: pass.passId,
      userName: pass.userName,
      userPhone: pass.userPhone,
      passType: pass.passType,
      duration: pass.duration,
      price: pass.price,
      validFrom: pass.validFrom,
      validTill: pass.validTill.toISOString().split('T')[0],
      paymentMethod: pass.paymentMethod,
      paymentId: pass.paymentId,
      purchaseTime: pass.purchaseTime,
      status: pass.status,
      isExpired: pass.isExpired(),
      remainingTime: pass.getRemainingTime()
    }));

    res.status(200).json({
      success: true,
      passes: responsePasses,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        hasNext: parseInt(page) < Math.ceil(total / parseInt(limit)),
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Get user passes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch passes',
      error: error.message
    });
  }
};

// Get single pass by ID
exports.getPassById = async (req, res) => {
  try {
    const { passId } = req.params;
    
    console.log(`Fetching pass: ${passId}`);
    
    const pass = await Pass.findOne({ passId })
      .select('passId userName userPhone passType duration price validFrom validTill paymentMethod paymentId purchaseTime status');
    
    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Pass not found'
      });
    }

    // Check if pass is expired and update status
    const isExpired = pass.isExpired();
    if (isExpired && pass.status === 'Active') {
      pass.status = 'Expired';
      await pass.save();
    }

    const responsePass = {
      passId: pass.passId,
      userName: pass.userName,
      userPhone: pass.userPhone,
      passType: pass.passType,
      duration: pass.duration,
      price: pass.price,
      validFrom: pass.validFrom,
      validTill: pass.validTill.toISOString().split('T')[0],
      paymentMethod: pass.paymentMethod,
      paymentId: pass.paymentId,
      purchaseTime: pass.purchaseTime,
      status: pass.status,
      isExpired: isExpired,
      remainingTime: pass.getRemainingTime()
    };

    res.status(200).json({
      success: true,
      passData: responsePass
    });

  } catch (error) {
    console.error('Get pass error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pass',
      error: error.message
    });
  }
};

// Get user's active passes only
exports.getUserActivePasses = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    console.log(`Fetching active passes for user: ${userId}`);

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const now = new Date();

    // Find passes that are not expired and status is Active
    const activePasses = await Pass.find({ 
      userId, 
      validTill: { $gte: now },
      status: 'Active'
    })
    .sort({ purchaseTime: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .select('passId userName userPhone passType duration price validFrom validTill paymentMethod paymentId purchaseTime status');

    const totalActive = await Pass.countDocuments({ 
      userId, 
      validTill: { $gte: now },
      status: 'Active'
    });

    const responsePasses = activePasses.map(pass => ({
      passId: pass.passId,
      userName: pass.userName,
      userPhone: pass.userPhone,
      passType: pass.passType,
      duration: pass.duration,
      price: pass.price,
      validFrom: pass.validFrom,
      validTill: pass.validTill.toISOString().split('T')[0],
      paymentMethod: pass.paymentMethod,
      paymentId: pass.paymentId,
      purchaseTime: pass.purchaseTime,
      status: pass.status,
      remainingTime: pass.getRemainingTime()
    }));

    res.status(200).json({
      success: true,
      message: `Found ${responsePasses.length} active passes`,
      passes: responsePasses,
      count: responsePasses.length,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(totalActive / parseInt(limit)),
        total: totalActive,
        hasNext: parseInt(page) < Math.ceil(totalActive / parseInt(limit)),
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Get user active passes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch active passes',
      error: error.message
    });
  }
};

// Get user's expired passes only
exports.getUserExpiredPasses = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    console.log(`Fetching expired passes for user: ${userId}`);

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const now = new Date();

    // Update expired passes first
    await Pass.updateExpiredPasses();

    // Find passes that are expired
    const expiredPasses = await Pass.find({ 
      userId,
      $or: [
        { validTill: { $lt: now } },
        { status: 'Expired' }
      ]
    })
    .sort({ purchaseTime: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .select('passId userName userPhone passType duration price validFrom validTill paymentMethod paymentId purchaseTime status');

    const totalExpired = await Pass.countDocuments({ 
      userId,
      $or: [
        { validTill: { $lt: now } },
        { status: 'Expired' }
      ]
    });

    const responsePasses = expiredPasses.map(pass => ({
      passId: pass.passId,
      userName: pass.userName,
      userPhone: pass.userPhone,
      passType: pass.passType,
      duration: pass.duration,
      price: pass.price,
      validFrom: pass.validFrom,
      validTill: pass.validTill.toISOString().split('T')[0],
      paymentMethod: pass.paymentMethod,
      paymentId: pass.paymentId,
      purchaseTime: pass.purchaseTime,
      status: 'Expired'
    }));

    res.status(200).json({
      success: true,
      message: `Found ${responsePasses.length} expired passes`,
      passes: responsePasses,
      count: responsePasses.length,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(totalExpired / parseInt(limit)),
        total: totalExpired,
        hasNext: parseInt(page) < Math.ceil(totalExpired / parseInt(limit)),
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Get user expired passes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch expired passes',
      error: error.message
    });
  }
};

// Get pass statistics for user
exports.getUserPassStats = async (req, res) => {
  try {
    const { userId } = req.params;
    const now = new Date();

    console.log(`Fetching pass statistics for user: ${userId}`);

    // Update expired passes first
    await Pass.updateExpiredPasses();

    // Get counts for different pass statuses
    const [totalPasses, activeCount, expiredCount, cancelledCount] = await Promise.all([
      Pass.countDocuments({ userId }),
      Pass.countDocuments({ userId, validTill: { $gte: now }, status: 'Active' }),
      Pass.countDocuments({ userId, $or: [{ validTill: { $lt: now } }, { status: 'Expired' }] }),
      Pass.countDocuments({ userId, status: 'Cancelled' })
    ]);

    // Calculate total amount spent
    const amountResult = await Pass.aggregate([
      { $match: { userId: require('mongoose').Types.ObjectId(userId) } },
      { $group: { _id: null, totalAmount: { $sum: '$price' } } }
    ]);

    const totalAmountSpent = amountResult.length > 0 ? amountResult[0].totalAmount : 0;

    res.status(200).json({
      success: true,
      message: 'Pass statistics fetched successfully',
      stats: {
        total: totalPasses,
        active: activeCount,
        expired: expiredCount,
        cancelled: cancelledCount,
        totalAmountSpent: totalAmountSpent
      }
    });

  } catch (error) {
    console.error('Get user pass stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pass statistics',
      error: error.message
    });
  }
};