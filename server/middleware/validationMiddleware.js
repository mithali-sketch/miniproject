import { errorResponse } from '../utils/responseHandler.js';

/**
 * Zod Schema Validation Middleware Generator
 */
export const validateRequest = (schema, source = 'body') => {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      req[source] = parsed;
      next();
    } catch (err) {
      const errors = err.errors ? err.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ') : err.message;
      return errorResponse(res, `Input Validation Error: ${errors}`, 400, 'VALIDATION_FAILED', err.errors);
    }
  };
};
