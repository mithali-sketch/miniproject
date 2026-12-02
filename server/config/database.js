import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

// Real Supabase Client Instance (when credentials provided)
export const supabase = (SUPABASE_URL && SUPABASE_KEY)
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false }
    })
  : null;

// ============================================================================
// RESILIENT EMBEDDED IN-MEMORY POSTGRESQL STORE
// Guarantees zero-downtime operation even if Supabase network drops or is unset.
// Aligns with all 7 DynamicZone-Twin operational categories.
// ============================================================================
const localStore = {
  users: [
    {
      user_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      full_name: 'Industrial Safety Officer',
      email: 'safety.admin@dynamiczone.io',
      role: 'Admin',
      created_at: new Date(Date.now() - 86400000 * 5).toISOString()
    },
    {
      user_id: 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
      full_name: 'Lead Plant Operator',
      email: 'operator.lead@dynamiczone.io',
      role: 'Operator',
      created_at: new Date(Date.now() - 86400000 * 3).toISOString()
    }
  ],
  // 1. Machine information
  machines: [
    {
      machine_id: 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
      machine_code: 'DZ-001',
      machine_name: 'Worker Safety Machine',
      operating_state: 'ACTIVE',
      machine_status: 'RUNNING', // RUNNING | STOPPED | INTERLOCKED | RESET_PERMITTED | UNKNOWN
      current_zone: 'NORMAL', // NORMAL | WARNING | RESTRICTED | ERROR
      normal_distance: 150.0,
      warning_distance: 50.0,
      restricted_distance: 30.0,
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      updated_at: new Date().toISOString()
    }
  ],
  // 6. Device information
  devices: [
    {
      device_id: 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
      device_code: 'ESP32-001',
      device_name: 'ESP32 DevKit V1 - Cell 01',
      machine_id: 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
      connected_machine: 'DZ-001',
      device_status: 'CONNECTED', // CONNECTED | DISCONNECTED | DEGRADED | FAULT
      sensor_status: 'ACTIVE', // ACTIVE | NO_ECHO | TIMEOUT | DISCONNECTED
      firmware_version: 'v1.4.2-edge',
      last_seen: new Date().toISOString(),
      created_at: new Date(Date.now() - 86400000 * 5).toISOString()
    }
  ],
  // 2. Sensor readings
  sensor_readings: [],
  // 3. Safety alerts
  alerts: [
    {
      alert_id: 'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380a55',
      machine_id: 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
      device_id: 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
      alert_type: 'System started',
      severity: 'INFO',
      description: 'DynamicZone-Twin edge controller booted. Dual safety thresholds loaded: Warning=50cm, Restricted=30cm.',
      alert_status: 'RESOLVED',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
    }
  ],
  // 4. Machine events
  machine_events: [
    {
      event_id: 'f5eebc99-9c0b-4ef8-bb6d-6bb9bd380a66',
      machine_id: 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
      event_name: 'System started',
      previous_status: 'STOPPED',
      current_status: 'RUNNING',
      event_reason: 'System initialization and safety self-test passed.',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
    }
  ],
  // 5. Manual reset history
  reset_logs: [],
  // 7. Performance measurements (Strictly computed from actual recorded tests — never imaginary)
  performance_metrics: []
};

// Seed starter baseline reading at 150 cm (Normal)
localStore.sensor_readings.push({
  reading_id: uuidv4(),
  device_id: 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
  machine_id: 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
  distance_cm: 100.0,
  detected_zone: 'NORMAL',
  sensor_status: 'ACTIVE',
  timestamp: new Date().toISOString()
});

// ----------------------------------------------------------------------------
// UNIFIED DATABASE ACCESS LAYER (db)
// ----------------------------------------------------------------------------
export const db = {
  // Query records
  async find(table, filter = {}) {
    if (supabase) {
      try {
        let query = supabase.from(table).select('*');
        Object.keys(filter).forEach(k => {
          if (filter[k] !== undefined && filter[k] !== null) {
            query = query.eq(k, filter[k]);
          }
        });
        const { data, error } = await query;
        if (!error && data) return data;
      } catch (err) {
        console.warn(`[Supabase Fallback] Querying local store for table '${table}':`, err.message);
      }
    }

    // Local in-memory filter
    const list = localStore[table] || [];
    return list.filter(item => {
      for (const [k, v] of Object.entries(filter)) {
        if (item[k] !== v) return false;
      }
      return true;
    });
  },

  // Find single record
  async findOne(table, filter = {}) {
    const results = await this.find(table, filter);
    return results[0] || null;
  },

  // Insert a record
  async insert(table, record) {
    const idKey = table.endsWith('s') ? `${table.slice(0, -1)}_id` : `${table}_id`;
    const newRecord = {
      [idKey]: record[idKey] || uuidv4(),
      ...record,
      timestamp: record.timestamp || new Date().toISOString(),
      created_at: record.created_at || new Date().toISOString()
    };

    if (supabase) {
      try {
        const { data, error } = await supabase.from(table).insert([newRecord]).select();
        if (!error && data && data[0]) {
          if (localStore[table]) localStore[table].unshift(data[0]);
          return data[0];
        }
      } catch (err) {
        console.warn(`[Supabase Fallback] Insert into local store for table '${table}':`, err.message);
      }
    }

    if (!localStore[table]) localStore[table] = [];
    localStore[table].unshift(newRecord);

    // Enforce data retention on high-frequency sensor readings (max 2000 in memory)
    if (table === 'sensor_readings' && localStore.sensor_readings.length > 2000) {
      localStore.sensor_readings.pop();
    }

    return newRecord;
  },

  // Update records
  async update(table, filter = {}, updates = {}) {
    const updatedWithTime = {
      ...updates,
      updated_at: new Date().toISOString()
    };

    if (supabase) {
      try {
        let query = supabase.from(table).update(updatedWithTime);
        Object.keys(filter).forEach(k => {
          query = query.eq(k, filter[k]);
        });
        const { data, error } = await query.select();
        if (!error && data) {
          if (localStore[table]) {
            localStore[table] = localStore[table].map(item => {
              const matches = Object.keys(filter).every(k => item[k] === filter[k]);
              return matches ? { ...item, ...updatedWithTime } : item;
            });
          }
          return data;
        }
      } catch (err) {
        console.warn(`[Supabase Fallback] Update local store for table '${table}':`, err.message);
      }
    }

    if (!localStore[table]) return [];
    const modified = [];
    localStore[table] = localStore[table].map(item => {
      const matches = Object.keys(filter).every(k => item[k] === filter[k]);
      if (matches) {
        const updated = { ...item, ...updatedWithTime };
        modified.push(updated);
        return updated;
      }
      return item;
    });

    return modified;
  },

  // Delete records (used for cleanup / non-critical alert clearing)
  async remove(table, predicate) {
    if (!localStore[table]) return 0;
    const before = localStore[table].length;
    localStore[table] = localStore[table].filter(item => !predicate(item));
    return before - localStore[table].length;
  },

  // Raw list accessor for testing/mocking
  _getLocalStore() {
    return localStore;
  }
};
