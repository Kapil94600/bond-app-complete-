// ============================================
// Form Validation
// ============================================

// ============================================
// Phone
// ============================================
export const validatePhone = (phone) => {
  if (!phone) return 'Phone number is required';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length < 10) return 'Phone must be at least 10 digits';
  if (cleaned.length > 15) return 'Phone must be at most 15 digits';
  return null;
};

// ============================================
// OTP
// ============================================
export const validateOTP = (otp) => {
  if (!otp) return 'OTP is required';
  if (otp.length !== 6) return 'OTP must be 6 digits';
  if (!/^\d{6}$/.test(otp)) return 'OTP must contain only numbers';
  return null;
};

// ============================================
// Email
// ============================================
export const validateEmail = (email) => {
  if (!email) return null; // Optional
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Invalid email address';
  }
  return null;
};

// ============================================
// Name
// ============================================
export const validateName = (name) => {
  if (!name) return 'Name is required';
  if (name.trim().length < 2) return 'Name must be at least 2 characters';
  if (name.trim().length > 50) return 'Name must be at most 50 characters';
  return null;
};

// ============================================
// Message
// ============================================
export const validateMessage = (message) => {
  if (!message || !message.trim()) return 'Message cannot be empty';
  if (message.length > 5000) return 'Message too long (max 5000 chars)';
  return null;
};

// ============================================
// Amount
// ============================================
export const validateAmount = (amount, min = 1, max = 100000) => {
  if (!amount) return 'Amount is required';
  const num = parseFloat(amount);
  if (isNaN(num)) return 'Invalid amount';
  if (num < min) return `Minimum amount is ${min}`;
  if (num > max) return `Maximum amount is ${max}`;
  return null;
};

// ============================================
// Coins
// ============================================
export const validateCoins = (coins) => {
  if (!coins) return 'Coins amount is required';
  const num = parseInt(coins);
  if (isNaN(num)) return 'Invalid coins';
  if (num <= 0) return 'Coins must be positive';
  return null;
};

export default {
  validatePhone,
  validateOTP,
  validateEmail,
  validateName,
  validateMessage,
  validateAmount,
  validateCoins,
};