/**
 * Scopes customer API requests to an authenticated customer account.
 * Compatible with an upstream shared auth middleware that sets req.user,
 * and falls back to explicit identity headers when mounted standalone.
 */
export const requireCustomerAuth = (req, res, next) => {
  const user = req.user;
  const headerId = req.headers['x-customer-id'] || req.headers['x-user-id'];
  const customerId = user?.id || user?._id || (typeof headerId === 'string' ? headerId.trim() : '');

  if (!customerId) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  const role = user?.role || req.headers['x-user-role'];
  if (role && String(role).toLowerCase() !== 'customer') {
    return res.status(403).json({ message: 'Customer access required.' });
  }

  req.customerId = String(customerId);
  return next();
};
