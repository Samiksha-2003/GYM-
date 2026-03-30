// Adds days to a specific date (Used for Membership Renewal)
const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

// Formats date to readable string (DD-MM-YYYY) for Invoices/UI
const formatDate = (date) => {
  const d = new Date(date);
  const day = (`0${d.getDate()}`).slice(-2);
  const month = (`0${d.getMonth() + 1}`).slice(-2);
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

// Checks if a date is in the past (Used for checking Membership Expiry)
const isDatePast = (date) => {
  return new Date(date) < new Date();
};

// Get start and end of current month (Used for Monthly Reports)
const getMonthRange = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { start, end };
};

module.exports = { addDays, formatDate, isDatePast, getMonthRange };