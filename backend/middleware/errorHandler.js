export function errorHandler(error, _req, res, _next) {
  if (error?.name === 'ValidationError') {
    const message = Object.values(error.errors).map(item => item.message).join(', ');
    return res.status(400).json({ success: false, message });
  }
  if (error?.code === 11000) {
    return res.status(409).json({ success: false, message: 'Duplicate value already exists' });
  }
  if (error?.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid resource identifier' });
  }
  const status = error.status || 500;
  res.status(status).json({ success: false, message: status === 500 ? 'Internal server error' : error.message });
}
