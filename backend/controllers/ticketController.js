

const Ticket = require('../models/ticketModel');
const crypto = require('crypto');

// Create a new ticket after successful payment
exports.createTicket = async (req, res) => {
  try {
    const {
      userId,
      fromPlace,
      toPlace,
      totalDistance,
      totalFare,
      paymentId,
      paymentMethod
    } = req.body;

    console.log('Creating ticket with data:', req.body);

    // Validate required fields
    if (!userId || !fromPlace || !toPlace || !totalDistance || !totalFare || !paymentId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: userId, fromPlace, toPlace, totalDistance, totalFare, paymentId, paymentMethod'
      });
    }

    // Generate unique ticket ID
    const ticketId = `PMPML${Date.now()}${crypto.randomInt(1000, 9999)}`;

    // Calculate validity time (4 minutes per km)
    const validityMinutes = Math.round(totalDistance * 4);
    const validUntil = new Date(Date.now() + (validityMinutes * 60 * 1000));

    // Create ticket
    const newTicket = new Ticket({
      ticketId,
      userId,
      fromPlace: typeof fromPlace === 'object' ? fromPlace.name : fromPlace,
      toPlace: typeof toPlace === 'object' ? toPlace.name : toPlace,
      totalDistance: Number(totalDistance),
      totalFare: Number(totalFare),
      paymentId,
      paymentMethod,
      validUntil
    });

    const savedTicket = await newTicket.save();

    // Return only required fields
    const responseTicket = {
      ticketId: savedTicket.ticketId,
      from: savedTicket.fromPlace,
      to: savedTicket.toPlace,
      distance: savedTicket.totalDistance,
      fare: savedTicket.totalFare,
      paymentMethod: savedTicket.paymentMethod,
      paymentId: savedTicket.paymentId,
      bookingDate: savedTicket.bookingDate,
      validUntil: savedTicket.validUntil,
      status: savedTicket.status
    };

    res.status(201).json({
      success: true,
      message: 'Ticket created successfully',
      ticket: responseTicket
    });

  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create ticket',
      error: error.message
    });
  }
};

// Get user tickets with pagination
exports.getUserTickets = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    console.log(`Fetching tickets for user: ${userId}`);

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Update expired tickets before fetching
    await Ticket.updateExpiredTickets();
    
    const tickets = await Ticket.find({ userId })
      .sort({ bookingDate: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('ticketId fromPlace toPlace totalDistance totalFare paymentMethod paymentId bookingDate validUntil status');
      
    const total = await Ticket.countDocuments({ userId });

    const responseTickets = tickets.map(ticket => ({
      ticketId: ticket.ticketId,
      from: ticket.fromPlace,
      to: ticket.toPlace,
      distance: ticket.totalDistance,
      fare: ticket.totalFare,
      paymentMethod: ticket.paymentMethod,
      paymentId: ticket.paymentId,
      bookingDate: ticket.bookingDate,
      validUntil: ticket.validUntil,
      status: ticket.status,
      isExpired: new Date() > ticket.validUntil,
      remainingTime: ticket.validUntil > new Date() ? Math.ceil((ticket.validUntil - new Date()) / (1000 * 60)) : 0
    }));

    res.status(200).json({
      success: true,
      tickets: responseTickets,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        hasNext: parseInt(page) < Math.ceil(total / parseInt(limit)),
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Get user tickets error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tickets',
      error: error.message
    });
  }
};

// Get single ticket by ID
exports.getTicketById = async (req, res) => {
  try {
    const { ticketId } = req.params;
    
    console.log(`Fetching ticket: ${ticketId}`);
    
    const ticket = await Ticket.findOne({ ticketId })
      .select('ticketId fromPlace toPlace totalDistance totalFare paymentMethod paymentId bookingDate validUntil status');
    
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Check if ticket is expired and update status
    const isExpired = new Date() > ticket.validUntil;
    if (isExpired && ticket.status === 'Active') {
      ticket.status = 'Expired';
      await ticket.save();
    }

    const responseTicket = {
      ticketId: ticket.ticketId,
      from: ticket.fromPlace,
      to: ticket.toPlace,
      distance: ticket.totalDistance,
      fare: ticket.totalFare,
      paymentMethod: ticket.paymentMethod,
      paymentId: ticket.paymentId,
      bookingDate: ticket.bookingDate,
      validUntil: ticket.validUntil,
      status: ticket.status,
      isExpired: isExpired,
      remainingTime: ticket.validUntil > new Date() ? Math.ceil((ticket.validUntil - new Date()) / (1000 * 60)) : 0
    };

    res.status(200).json({
      success: true,
      ticket: responseTicket
    });

  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ticket',
      error: error.message
    });
  }
};

// Get user's active tickets only (FIXED VERSION)
exports.getUserActiveTickets = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    console.log(`Fetching active tickets for user: ${userId}`);

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const now = new Date();

    // Find tickets that are not expired (validUntil > now) and status is Active
    const activeTickets = await Ticket.find({ 
      userId, 
      validUntil: { $gt: now },
      status: 'Active'
    })
    .sort({ bookingDate: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .select('ticketId fromPlace toPlace totalDistance totalFare paymentMethod paymentId bookingDate validUntil status');

    const totalActive = await Ticket.countDocuments({ 
      userId, 
      validUntil: { $gt: now },
      status: 'Active'
    });

    const responseTickets = activeTickets.map(ticket => ({
      ticketId: ticket.ticketId,
      from: ticket.fromPlace,
      to: ticket.toPlace,
      distance: ticket.totalDistance,
      fare: ticket.totalFare,
      paymentMethod: ticket.paymentMethod,
      paymentId: ticket.paymentId,
      bookingDate: ticket.bookingDate,
      validUntil: ticket.validUntil,
      status: ticket.status,
      remainingTime: Math.ceil((ticket.validUntil - now) / (1000 * 60))
    }));

    res.status(200).json({
      success: true,
      message: `Found ${responseTickets.length} active tickets`,
      tickets: responseTickets,
      count: responseTickets.length,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(totalActive / parseInt(limit)),
        total: totalActive,
        hasNext: parseInt(page) < Math.ceil(totalActive / parseInt(limit)),
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Get user active tickets error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch active tickets',
      error: error.message
    });
  }
};

// Get user's expired tickets only (NEW API)
exports.getUserExpiredTickets = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    console.log(`Fetching expired tickets for user: ${userId}`);

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const now = new Date();

    // Update expired tickets first
    await Ticket.updateExpiredTickets();

    // Find tickets that are expired (validUntil <= now OR status is Expired)
    const expiredTickets = await Ticket.find({ 
      userId,
      $or: [
        { validUntil: { $lte: now } },
        { status: 'Expired' }
      ]
    })
    .sort({ bookingDate: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .select('ticketId fromPlace toPlace totalDistance totalFare paymentMethod paymentId bookingDate validUntil status');

    const totalExpired = await Ticket.countDocuments({ 
      userId,
      $or: [
        { validUntil: { $lte: now } },
        { status: 'Expired' }
      ]
    });

    const responseTickets = expiredTickets.map(ticket => ({
      ticketId: ticket.ticketId,
      from: ticket.fromPlace,
      to: ticket.toPlace,
      distance: ticket.totalDistance,
      fare: ticket.totalFare,
      paymentMethod: ticket.paymentMethod,
      paymentId: ticket.paymentId,
      bookingDate: ticket.bookingDate,
      validUntil: ticket.validUntil,
      status: 'Expired',
      expiredSince: Math.ceil((now - ticket.validUntil) / (1000 * 60)) // Minutes since expired
    }));

    res.status(200).json({
      success: true,
      message: `Found ${responseTickets.length} expired tickets`,
      tickets: responseTickets,
      count: responseTickets.length,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(totalExpired / parseInt(limit)),
        total: totalExpired,
        hasNext: parseInt(page) < Math.ceil(totalExpired / parseInt(limit)),
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Get user expired tickets error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch expired tickets',
      error: error.message
    });
  }
};

// Get ticket statistics for user (NEW API)
exports.getUserTicketStats = async (req, res) => {
  try {
    const { userId } = req.params;
    const now = new Date();

    console.log(`Fetching ticket statistics for user: ${userId}`);

    // Update expired tickets first
    await Ticket.updateExpiredTickets();

    // Get counts for different ticket statuses
    const [totalTickets, activeCount, expiredCount, usedCount, cancelledCount] = await Promise.all([
      Ticket.countDocuments({ userId }),
      Ticket.countDocuments({ userId, validUntil: { $gt: now }, status: 'Active' }),
      Ticket.countDocuments({ userId, $or: [{ validUntil: { $lte: now } }, { status: 'Expired' }] }),
      Ticket.countDocuments({ userId, status: 'Used' }),
      Ticket.countDocuments({ userId, status: 'Cancelled' })
    ]);

    // Calculate total fare spent
    const fareResult = await Ticket.aggregate([
      { $match: { userId: mongoose.Types.ObjectId(userId) } },
      { $group: { _id: null, totalFare: { $sum: '$totalFare' } } }
    ]);

    const totalFareSpent = fareResult.length > 0 ? fareResult[0].totalFare : 0;

    res.status(200).json({
      success: true,
      message: 'Ticket statistics fetched successfully',
      stats: {
        total: totalTickets,
        active: activeCount,
        expired: expiredCount,
        used: usedCount,
        cancelled: cancelledCount,
        totalFareSpent: totalFareSpent
      }
    });

  } catch (error) {
    console.error('Get user ticket stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ticket statistics',
      error: error.message
    });
  }
};