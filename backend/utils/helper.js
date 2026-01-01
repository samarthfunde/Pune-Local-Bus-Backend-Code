const { format } = require('date-fns');

// Generate unique ticket ID (matches your Flutter implementation)
const generateTicketId = (type = 'feedback') => {
  const now = new Date();
  const timestamp = format(now, 'yyyyMMddHHmm');
  const random = (now.getMilliseconds() % 1000).toString().padStart(3, '0');
  
  const prefix = type === 'complaint' ? 'PMPML' : 'FEED';
  return `${prefix}${timestamp}${random}`;
};

// Get estimated resolution time based on priority
const getEstimatedResolution = (priority) => {
  const resolutionTimes = {
    'Low': '5-7 business days',
    'Medium': '3-5 business days',
    'High': '1-2 business days',
    'Urgent': '24-48 hours'
  };
  return resolutionTimes[priority] || '3-5 business days';
};

// Get pagination metadata
const getPaginationMeta = (page, limit, total) => {
  const currentPage = parseInt(page);
  const pageSize = parseInt(limit);
  const totalPages = Math.ceil(total / pageSize);
  
  return {
    currentPage,
    pageSize,
    totalPages,
    totalItems: total,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
    nextPage: currentPage < totalPages ? currentPage + 1 : null,
    prevPage: currentPage > 1 ? currentPage - 1 : null
  };
};

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone number format (Indian format)
const isValidPhone = (phone) => {
  // Remove any non-digit characters except +
  const cleanPhone = phone.replace(/[^\d+]/g, '');
  
  // Check for various Indian phone formats
  const phonePatterns = [
    /^\+91[6-9]\d{9}$/, // +91 followed by 10 digits starting with 6-9
    /^91[6-9]\d{9}$/,   // 91 followed by 10 digits starting with 6-9
    /^[6-9]\d{9}$/      // 10 digits starting with 6-9
  ];
  
  return phonePatterns.some(pattern => pattern.test(cleanPhone));
};

// Sanitize text input
const sanitizeText = (text) => {
  if (typeof text !== 'string') return '';
  
  return text
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/\s+/g, ' '); // Replace multiple spaces with single space
};

// Get priority level number for sorting
const getPriorityLevel = (priority) => {
  const levels = {
    'Low': 1,
    'Medium': 2,
    'High': 3,
    'Urgent': 4
  };
  return levels[priority] || 2;
};

// Format date for display
const formatDisplayDate = (date) => {
  return format(new Date(date), 'dd MMM yyyy, hh:mm a');
};

// Get category color for UI
const getCategoryColor = (category) => {
  const colors = {
    // Common categories
    'Service Quality': '#3498db',
    'Driver Behavior': '#e67e22',
    'Bus Condition': '#27ae60',
    'Route Issues': '#f39c12',
    'Payment Issues': '#d35400',
    'App Issues': '#9b59b6',
    'Safety Concerns': '#e74c3c',
    'Cleanliness': '#16a085',
    'Punctuality': '#2980b9',
    'Other': '#95a5a6'
  };
  
  return colors[category] || '#95a5a6';
};

// Generate response templates based on feedback type and category
const getResponseTemplate = (type, category) => {
  if (type === 'feedback') {
    return `Thank you for your valuable feedback regarding ${category.toLowerCase()}. We appreciate your input and will use it to improve our services.`;
  } else {
    const templates = {
      'Service Quality': 'We have received your complaint about service quality. Our operations team will investigate and take necessary action.',
      'Driver Behavior': 'Your complaint about driver behavior has been forwarded to our training department for immediate attention.',
      'Bus Condition': 'We have noted your concerns about bus condition and will coordinate with our maintenance department.',
      'Route Issues': 'We have received your complaint about route issues and will coordinate with our planning department.',
      'Payment Issues': 'Your payment-related concern has been escalated to our finance team for resolution.',
      'App Issues': 'Our technical team has been notified about the app issue you reported. We will work to resolve it promptly.',
      'Safety Concerns': 'Safety is our top priority. Your concern has been immediately escalated to our safety department.',
      'Cleanliness': 'We take cleanliness seriously. Your complaint has been forwarded to our maintenance team.',
      'Punctuality': 'We understand the importance of punctuality. Your concern has been noted by our operations team.',
      'Other': 'We have received your complaint and will address it according to our standard procedures.'
    };
    
    return templates[category] || 'We have received your complaint and will address it according to our standard procedures.';
  }
};

// Validate required fields for feedback/complaint
const validateSubmissionData = (data, type) => {
  const errors = [];
  
  // Common required fields
  const requiredFields = ['userId', 'userName', 'category', 'subject', 'message'];
  
  requiredFields.forEach(field => {
    if (!data[field] || (typeof data[field] === 'string' && data[field].trim() === '')) {
      errors.push(`${field} is required`);
    }
  });
  
  // Type-specific validations
  if (type === 'feedback') {
    if (data.message && data.message.trim().length < 10) {
      errors.push('Feedback message must be at least 10 characters long');
    }
    
    if (data.rating && (data.rating < 1 || data.rating > 5)) {
      errors.push('Rating must be between 1 and 5');
    }
  } else if (type === 'complaint') {
    if (data.message && data.message.trim().length < 20) {
      errors.push('Complaint description must be at least 20 characters long');
    }
    
    const validPriorities = ['Low', 'Medium', 'High', 'Urgent'];
    if (data.priority && !validPriorities.includes(data.priority)) {
      errors.push('Invalid priority level');
    }
  }
  
  // Email validation (if provided)
  if (data.userEmail && data.userEmail.trim() && !isValidEmail(data.userEmail)) {
    errors.push('Invalid email format');
  }
  
  // Phone validation (if provided)
  if (data.userPhone && data.userPhone.trim() && !isValidPhone(data.userPhone)) {
    errors.push('Invalid phone number format');
  }
  
  return errors;
};

// Create standardized API response
const createApiResponse = (success, message, data = null, errors = null) => {
  const response = {
    success,
    message,
    timestamp: new Date().toISOString()
  };
  
  if (data) response.data = data;
  if (errors) response.errors = errors;
  
  return response;
};

module.exports = {
  generateTicketId,
  getEstimatedResolution,
  getPaginationMeta,
  isValidEmail,
  isValidPhone,
  sanitizeText,
  getPriorityLevel,
  formatDisplayDate,
  getCategoryColor,
  getResponseTemplate,
  validateSubmissionData,
  createApiResponse
};