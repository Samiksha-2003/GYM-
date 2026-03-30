// Simple regex-based validation helpers

const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};

const validatePassword = (password) => {
  // Enforce: Min 6 chars, at least one number
  return password.length >= 6 && /\d/.test(password);
};

const validatePhone = (phone) => {
  // Checks for 10-digit number (Adjust based on your region)
  const re = /^\d{10}$/;
  return re.test(phone);
};

module.exports = { validateEmail, validatePassword, validatePhone };