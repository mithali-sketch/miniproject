import { errorResponse } from '../utils/responseHandler.js';

/**
 * Centralized Global Error Handler Middleware
 */
export const errorHandler = (err, req, res, next) => {
  console.error('[Global Error Handler]:', err);

  const statusCode = err.status || err.statusCode || 500;
  const message = err.message || 'An unexpected internal safety platform error occurred.';
  const code = err.code || 'INTERNAL_SERVER_ERROR';

  return errorResponse(res, message, statusCode, code, process.env.NODE_ENV === 'development' ? err.stack : undefined);
};

/**
 * 404 Route Not Found Handler
 */
export const notFoundHandler = (req, res) => {
  return errorResponse(res, `Endpoint not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND');
};
