/**
 * Global Express error-handling middleware.
 * Normalizes Mongoose and server errors into `{ message }` JSON responses.
 */
export const errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const firstError = Object.values(err.errors || {})[0];
    const message = firstError?.message || err.message || 'Validation failed';
    return res.status(400).json({ message });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'That id is not valid' });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: 'That already exists' });
  }

  console.error(err);
  return res.status(500).json({ message: 'Something went wrong on the server' });
};
