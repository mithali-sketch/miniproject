/**
 * ============================================================================
 * UNIFIED API RESPONSE HANDLER
 * Guarantees clean, consistent JSON envelopes across all endpoints.
 * ============================================================================
 */

export const successResponse = (res, data = null, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  });
};

export const errorResponse = (res, message = 'Internal Server Error', statusCode = 500, code = 'SERVER_ERROR', details = null) => {
  return res.status(statusCode).json({
    success: false,
    code,
    error: message,
    details: details || undefined,
    timestamp: new Date().toISOString()
  });
};
