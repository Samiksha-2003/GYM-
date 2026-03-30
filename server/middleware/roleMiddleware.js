// Grant access to specific roles
const authorize = (...roles) => {
    return (req, res, next) => {
      if (!req.user.role || !roles.includes(req.user.role)) {
        return res.status(403).json({ 
          message: `User role '${req.user.role}' is not authorized to access this route` 
        });
      }
      next();
    };
  };
  
// Specific helper for Admin
const admin = (req, res, next) => {
if (req.user && req.user.role === 'admin') {
    next();
} else {
    res.status(403).json({ message: 'Not authorized as an admin' });
}
};

// Specific helper for Trainer
const trainer = (req, res, next) => {
if (req.user && (req.user.role === 'trainer' || req.user.role === 'admin')) {
    next();
} else {
    res.status(403).json({ message: 'Not authorized as a trainer' });
}
};
  
module.exports = { authorize, admin, trainer };