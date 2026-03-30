const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
  // Generates a token containing the user ID and Role
  // Expires in 30 days as per your requirement for persistent login
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

module.exports = generateToken;