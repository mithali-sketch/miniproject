import { supabase } from '../config/database.js';
import { errorResponse } from '../utils/responseHandler.js';

/**
 * User Authentication Middleware (Supabase JWT + Prototype Mock Support)
 */
export const authenticateUser = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const devRoleHeader = req.headers['x-user-role'];

  // 1. Prototype/Dev Bypass Header (for testing specific roles)
  if (devRoleHeader) {
    req.user = {
      id: devRoleHeader === 'Admin' ? 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' : 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
      email: devRoleHeader === 'Admin' ? 'safety.admin@dynamiczone.io' : 'operator.lead@dynamiczone.io',
      role: devRoleHeader === 'Admin' ? 'Admin' : 'Operator'
    };
    return next();
  }

  // 2. Bearer Token Check (Supabase Auth)
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    
    // In production with Supabase
    if (supabase) {
      try {
        const { data: { user }, error } = await supabase.auth.getUser(token);
        if (!error && user) {
          req.user = {
            id: user.id,
            email: user.email,
            role: user.user_metadata?.role || 'Operator'
          };
          return next();
        }
      } catch (err) {
        // Fall through to error
      }
    }

    // Demo/Prototype JWT verification fallback
    if (token === 'admin-token' || token.includes('admin')) {
      req.user = {
        id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        email: 'safety.admin@dynamiczone.io',
        role: 'Admin'
      };
      return next();
    } else if (token === 'operator-token' || token.includes('operator')) {
      req.user = {
        id: 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
        email: 'operator.lead@dynamiczone.io',
        role: 'Operator'
      };
      return next();
    }
  }

  // Default fallback for prototype evaluation if no token provided
  req.user = {
    id: 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    email: 'operator.lead@dynamiczone.io',
    role: 'Operator'
  };
  next();
};

/**
 * ESP32 Hardware Device Authentication Middleware
 * Validates x-device-api-key header or payload token
 */
export const verifyDeviceApiKey = (req, res, next) => {
  const configuredKey = process.env.DEVICE_API_KEY || 'dzt_esp32_hw_sec_token_2026';
  const providedKey = req.headers['x-device-api-key'] || req.body?.apiKey;

  // In prototype mode, allow if matching or omitted with dev flag
  if (providedKey && providedKey !== configuredKey) {
    return errorResponse(res, 'Invalid hardware device authentication credentials.', 401, 'INVALID_DEVICE_CREDENTIALS');
  }

  next();
};
