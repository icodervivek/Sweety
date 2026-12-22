export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

export function errorHandler(error, _req, res, _next) {
  const status = error.status || (error.code === 'P2002' ? 409 : 500);
  const message = error.code === 'P2002' ? 'A reading already exists for this date and slot.' : error.message;
  if (status >= 500) console.error(error);
  res.status(status).json({ message: message || 'Something went wrong.' });
}
