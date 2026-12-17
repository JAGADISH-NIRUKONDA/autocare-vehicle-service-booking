import crypto from 'node:crypto';

const getJwtSecret = () => process.env.JWT_SECRET || 'autocare-dev-secret';

const base64UrlDecode = (str) => {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(padded, 'base64').toString('utf8');
};

/**
 * Verifies a HS256 JWT token using Node's built-in crypto module.
 */
export const verifyJwtToken = (token) => {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid token format');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const data = `${headerB64}.${payloadB64}`;
  const expectedSig = crypto
    .createHmac('sha256', getJwtSecret())
    .update(data)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const sigBuf = Buffer.from(signatureB64);
  const expectedBuf = Buffer.from(expectedSig);

  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    throw new Error('Invalid token signature');
  }

  const payload = JSON.parse(base64UrlDecode(payloadB64));
  if (payload.exp && Date.now() >= payload.exp * 1000) {
    throw new Error('Token expired');
  }

  return payload;
};

/**
 * Middleware that requires a valid Bearer JWT in the Authorization header.
 */
export const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Authentication required',
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      message: 'Authentication required',
    });
  }

  try {
    const payload = verifyJwtToken(token);
    const userId = payload.sub || payload.id || payload._id;

    if (!userId) {
      return res.status(401).json({
        message: 'Invalid authentication token',
      });
    }

    req.user = {
      id: String(userId),
      role: payload.role,
      email: payload.email,
    };

    return next();
  } catch {
    return res.status(401).json({
      message: 'Invalid or expired authentication token',
    });
  }
};

/**
 * Middleware that enforces the authenticated user has one of the allowed roles.
 */
export const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      message: 'Authentication required',
    });
  }

  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      message: 'Forbidden: insufficient permissions',
    });
  }

  return next();
};
