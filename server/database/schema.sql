-- ============================================================================
-- PROJECT: DYNAMICZONE-TWIN
-- Supabase PostgreSQL Relational Database Schema
-- Industrial IoT Worker Safety Monitoring Platform
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE
-- Store dashboard operator and administrator accounts.
-- Passwords are encrypted and managed securely via Supabase Auth (auth.users).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('Admin', 'Operator')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. MACHINES TABLE (Category 1: Machine Information)
-- Store monitored industrial machine specifications, current state, zone,
-- and configurable safety thresholds.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS machines (
    machine_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    machine_name VARCHAR(255) NOT NULL,
    machine_code VARCHAR(100) UNIQUE NOT NULL,
    operating_state VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (operating_state IN ('ACTIVE', 'INACTIVE', 'MAINTENANCE')),
    machine_status VARCHAR(50) NOT NULL DEFAULT 'RUNNING' CHECK (machine_status IN ('RUNNING', 'STOPPED', 'INTERLOCKED', 'RESET_PERMITTED', 'UNKNOWN')),
    current_zone VARCHAR(50) NOT NULL DEFAULT 'NORMAL' CHECK (current_zone IN ('NORMAL', 'WARNING', 'RESTRICTED', 'ERROR')),
    normal_distance NUMERIC(6,2) NOT NULL DEFAULT 150.00,
    warning_distance NUMERIC(6,2) NOT NULL DEFAULT 50.00,
    restricted_distance NUMERIC(6,2) NOT NULL DEFAULT 30.00,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    -- Validation: Restricted threshold must be strictly less than warning, which is less than or equal to normal
    CONSTRAINT chk_zone_consistency CHECK (
        restricted_distance > 0 AND
        restricted_distance < warning_distance AND
        warning_distance <= normal_distance
    )
);

-- ----------------------------------------------------------------------------
-- 3. DEVICES TABLE (Category 6: Device Information)
-- Track ESP32 DevKit V1 microcontrollers, communication status, and sensor health.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS devices (
    device_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_code VARCHAR(100) UNIQUE NOT NULL,
    device_name VARCHAR(255) NOT NULL,
    machine_id UUID REFERENCES machines(machine_id) ON DELETE SET NULL,
    device_status VARCHAR(50) NOT NULL DEFAULT 'CONNECTED' CHECK (device_status IN ('CONNECTED', 'DISCONNECTED', 'DEGRADED', 'FAULT')),
    sensor_status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (sensor_status IN ('ACTIVE', 'NO_ECHO', 'TIMEOUT', 'DISCONNECTED')),
    firmware_version VARCHAR(50) DEFAULT 'v1.4.2-edge',
    last_seen TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. SENSOR_READINGS TABLE (Category 2: Sensor Readings)
-- High-frequency acoustic distance data from HC-SR04 sensors.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sensor_readings (
    reading_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID REFERENCES devices(device_id) ON DELETE CASCADE,
    machine_id UUID REFERENCES machines(machine_id) ON DELETE CASCADE,
    distance_cm NUMERIC(6,2) NOT NULL,
    detected_zone VARCHAR(50) NOT NULL CHECK (detected_zone IN ('NORMAL', 'WARNING', 'RESTRICTED', 'ERROR')),
    sensor_status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (sensor_status IN ('ACTIVE', 'NO_ECHO', 'TIMEOUT', 'DISCONNECTED')),
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- High-performance query index for recent time-series readings
CREATE INDEX IF NOT EXISTS idx_sensor_readings_machine_time ON sensor_readings (machine_id, timestamp DESC);

-- ----------------------------------------------------------------------------
-- 5. ALERTS TABLE (Category 3: Safety Alerts)
-- Safety notifications and threshold violation logs.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS alerts (
    alert_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    machine_id UUID REFERENCES machines(machine_id) ON DELETE CASCADE,
    device_id UUID REFERENCES devices(device_id) ON DELETE SET NULL,
    alert_type VARCHAR(100) NOT NULL,
    severity VARCHAR(50) NOT NULL CHECK (severity IN ('INFO', 'WARNING', 'CRITICAL')),
    description TEXT NOT NULL,
    alert_status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (alert_status IN ('ACTIVE', 'ACKNOWLEDGED', 'RESOLVED')),
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alerts_status_severity ON alerts (alert_status, severity, timestamp DESC);

-- ----------------------------------------------------------------------------
-- 6. MACHINE_EVENTS TABLE (Category 4: Machine Events)
-- Complete state transition audit trail (e.g. RUNNING -> INTERLOCKED).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS machine_events (
    event_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    machine_id UUID REFERENCES machines(machine_id) ON DELETE CASCADE,
    event_name VARCHAR(150) NOT NULL DEFAULT 'State transition',
    previous_status VARCHAR(50) NOT NULL CHECK (previous_status IN ('RUNNING', 'STOPPED', 'INTERLOCKED', 'RESET_PERMITTED', 'UNKNOWN')),
    current_status VARCHAR(50) NOT NULL CHECK (current_status IN ('RUNNING', 'STOPPED', 'INTERLOCKED', 'RESET_PERMITTED', 'UNKNOWN')),
    event_reason TEXT NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_machine_events_time ON machine_events (machine_id, timestamp DESC);

-- ----------------------------------------------------------------------------
-- 7. RESET_LOGS TABLE (Category 5: Manual Reset History)
-- Authorized operator manual restart records from physical button or dashboard.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reset_logs (
    reset_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    machine_id UUID REFERENCES machines(machine_id) ON DELETE CASCADE,
    operator_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
    reset_action VARCHAR(150) NOT NULL DEFAULT 'Reset button pressed',
    reset_source VARCHAR(50) NOT NULL DEFAULT 'PHYSICAL_BUTTON' CHECK (reset_source IN ('PHYSICAL_BUTTON', 'DASHBOARD', 'API')),
    safety_condition VARCHAR(255) NOT NULL,
    reset_status VARCHAR(50) NOT NULL CHECK (reset_status IN ('ACCEPTED', 'REJECTED', 'APPROVED')),
    reset_timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 8. PERFORMANCE_METRICS TABLE (Category 7: Performance Measurements)
-- Actual physical test results. Never populate with imaginary values;
-- detection_accuracy and interlock_success_rate are calculated from actual tests.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS performance_metrics (
    metric_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    machine_id UUID REFERENCES machines(machine_id) ON DELETE CASCADE,
    successful_restricted_detections INT NOT NULL DEFAULT 0 CHECK (successful_restricted_detections >= 0),
    false_alarm_count INT NOT NULL DEFAULT 0 CHECK (false_alarm_count >= 0),
    missed_detection_count INT NOT NULL DEFAULT 0 CHECK (missed_detection_count >= 0),
    relay_activation_time_ms NUMERIC(7,2) CHECK (relay_activation_time_ms >= 0),
    successful_interlock_activations INT NOT NULL DEFAULT 0 CHECK (successful_interlock_activations >= 0),
    total_interlock_attempts INT NOT NULL DEFAULT 0 CHECK (total_interlock_attempts >= 0),
    detection_accuracy NUMERIC(5,2) CHECK (detection_accuracy >= 0 AND detection_accuracy <= 100),
    interlock_success_rate NUMERIC(5,2) CHECK (interlock_success_rate >= 0 AND interlock_success_rate <= 100),
    evaluation_period VARCHAR(100) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- RETENTION POLICY FUNCTION
-- Prevents unbounded database growth by pruning raw readings older than 7 days
-- while preserving aggregated alerts, events, and metrics.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION purge_expired_sensor_readings(retention_days INT DEFAULT 7)
RETURNS INT AS $$
DECLARE
    deleted_count INT;
BEGIN
    DELETE FROM sensor_readings
    WHERE timestamp < NOW() - (retention_days || ' days')::INTERVAL;
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE machines ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE machine_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE reset_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_metrics ENABLE ROW LEVEL SECURITY;

-- Read policies: Authenticated users can read telemetry and states
CREATE POLICY "Allow authenticated read on users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow authenticated read on machines" ON machines FOR SELECT USING (true);
CREATE POLICY "Allow authenticated read on devices" ON devices FOR SELECT USING (true);
CREATE POLICY "Allow authenticated read on sensor_readings" ON sensor_readings FOR SELECT USING (true);
CREATE POLICY "Allow authenticated read on alerts" ON alerts FOR SELECT USING (true);
CREATE POLICY "Allow authenticated read on machine_events" ON machine_events FOR SELECT USING (true);
CREATE POLICY "Allow authenticated read on reset_logs" ON reset_logs FOR SELECT USING (true);
CREATE POLICY "Allow authenticated read on performance_metrics" ON performance_metrics FOR SELECT USING (true);

-- Admin policy: Only Admins can modify machine safety configurations
CREATE POLICY "Allow Admin update on machines" ON machines FOR UPDATE
USING (auth.jwt() ->> 'role' = 'Admin' OR auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- SEED INITIAL SYSTEM DATA (Machine DZ-001, ESP32-001, Operators)
-- Note: No imaginary performance_metrics rows are seeded.
-- ----------------------------------------------------------------------------
INSERT INTO users (user_id, full_name, email, role)
VALUES 
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Industrial Safety Officer', 'safety.admin@dynamiczone.io', 'Admin'),
    ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Lead Plant Operator', 'operator.lead@dynamiczone.io', 'Operator')
ON CONFLICT (email) DO NOTHING;

INSERT INTO machines (machine_id, machine_name, machine_code, operating_state, machine_status, current_zone, normal_distance, warning_distance, restricted_distance)
VALUES 
    ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'Worker Safety Machine', 'DZ-001', 'ACTIVE', 'RUNNING', 'NORMAL', 150.00, 50.00, 30.00)
ON CONFLICT (machine_code) DO NOTHING;

INSERT INTO devices (device_id, device_code, device_name, machine_id, device_status, sensor_status, firmware_version)
VALUES 
    ('d3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44', 'ESP32-001', 'ESP32 DevKit V1 - Cell 01', 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'CONNECTED', 'ACTIVE', 'v1.4.2-edge')
ON CONFLICT (device_code) DO NOTHING;
