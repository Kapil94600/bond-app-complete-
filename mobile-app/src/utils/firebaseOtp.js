// ============================================
// Firebase OTP — Global Confirmation Store
// Route params can't hold non-serializable objects
// ============================================

let _confirmation = null;

export const setConfirmation = (confirmation) => {
  _confirmation = confirmation;
};

export const getConfirmation = () => {
  return _confirmation;
};

export const clearConfirmation = () => {
  _confirmation = null;
};

export default {
  setConfirmation,
  getConfirmation,
  clearConfirmation,
};