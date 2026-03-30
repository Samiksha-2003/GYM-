const errorHandler = (err, req, res, next) => {
    // If status code is 200 (OK) but there's an error, default to 500 (Server Error)
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
    res.status(statusCode);
  
    res.json({
      message: err.message,
      // Show stack trace only in development mode for debugging
      stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
  };
  
  module.exports = { errorHandler };