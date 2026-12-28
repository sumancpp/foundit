import jwt from 'jsonwebtoken';

/**
 * Express middleware that verifies the Bearer JWT in the Authorization header
 * and attaches `req.userId`.
 */
export const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Sign in to continue' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: 'Sign in to continue' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.id;
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has ended. Sign in again' });
  }
};
