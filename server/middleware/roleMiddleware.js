import { errorResponse } from '../utils/responseHandler.js';

/**
 * Role-Based Access Control (RBAC) Middleware
 * Restricts endpoints to authorized roles (e.g. ['Admin'])
 */
export const requireRole = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required.', 401, 'UNAUTHENTICATED');
    }

    const userRole = req.user.role || 'Operator';

    if (!allowedRoles.includes(userRole)) {
      return errorResponse(
        res,
        `Access denied: Action requires [${allowedRoles.join(' or ')}] authorization. Your current role is '${userRole}'.`,
        403,
        'FORBIDDEN_INSUFFICIENT_ROLE'
      );
    }

    next();
  };
};
