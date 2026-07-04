const errorHandler = (err, req, res, next) => {
  console.error('Unhandled Error:', err.message || err);
  
  const statusCode = err.status || 500;
  const message = err.message || 'An unexpected server error occurred';

  res.status(statusCode).json({
    success: false,
    message,
    data: process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}
  });
};

module.exports = errorHandler;
