/**
 * ============================================================================
 * ZONE CALCULATOR UTILITY
 * Evaluates worker proximity against configurable machine safety thresholds.
 * ============================================================================
 */

export const calculateSafetyZone = (distanceCm, machineConfig) => {
  if (distanceCm === null || distanceCm === undefined || distanceCm < 0) {
    return 'ERROR';
  }

  const dist = Number(distanceCm);
  const restrictedLimit = Number(machineConfig.restricted_distance || 30.0);
  const warningLimit = Number(machineConfig.warning_distance || 50.0);

  if (dist <= restrictedLimit) {
    return 'RESTRICTED';
  } else if (dist <= warningLimit) {
    return 'WARNING';
  } else {
    return 'NORMAL';
  }
};

/**
 * Validates logical consistency of safety thresholds.
 * Rule: 0 < restricted_distance < warning_distance <= normal_distance
 */
export const validateThresholds = (restricted, warning, normal) => {
  const r = Number(restricted);
  const w = Number(warning);
  const n = normal ? Number(normal) : 400.0;

  if (isNaN(r) || isNaN(w)) {
    return { valid: false, error: 'Threshold values must be valid numbers.' };
  }

  if (r <= 0) {
    return { valid: false, error: 'Restricted threshold must be greater than 0 cm.' };
  }

  if (r >= w) {
    return {
      valid: false,
      error: `Restricted threshold (${r} cm) must be strictly LESS than warning threshold (${w} cm).`
    };
  }

  if (n && w > n) {
    return {
      valid: false,
      error: `Warning threshold (${w} cm) cannot exceed normal baseline distance (${n} cm).`
    };
  }

  return { valid: true };
};
