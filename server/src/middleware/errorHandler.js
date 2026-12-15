export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error?.code === 11000) {
    return res.status(409).json({ message: 'An account with that email already exists.' });
  }
  if (error?.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }
  if (error?.name === 'CastError') {
    return res.status(400).json({ message: 'The requested item ID is invalid.' });
  }

  const status = Number(error.statusCode ?? error.status) || 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({
    message: status >= 500 ? 'Something went wrong on the server. Please try again.' : (error.message || 'Request failed.')
  });
}
