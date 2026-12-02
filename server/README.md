# DynamicZone-Twin Backend System
### Edge-Intelligent IoT Worker Safety Monitoring Platform

DynamicZone-Twin provides a high-reliability, modular Node.js/Express and Supabase PostgreSQL backend bridging the **ESP32 DevKit V1 IoT hardware**, **HC-SR04 ultrasonic rangefinder**, and the **React.js Digital Twin Dashboard**.

---

## ⚠️ Important Safety Philosophy & Disclaimer

> [!IMPORTANT]
> **Edge Decision Autonomy:** The ESP32 edge microcontroller independently handles all time-critical safety decisions (< 15 ms relay cutoff). The backend is **never** responsible for emergency machine stopping, ensuring network latency or server disconnects never compromise physical worker safety.
> 
> **Prototype Status:** This system is an engineering prototype. Industrial deployments require safety-rated PL/SIL-certified safety controllers, force-guided contactors, and redundant sensing per ISO 13849-1 / IEC 62061.

---

## 🛠️ Technology Stack

- **Runtime:** Node.js (v20+)
- **Web Framework:** Express.js (v4.21+)
- **Database:** Supabase PostgreSQL (`@supabase/supabase-js`) with built-in resilient in-memory fallback
- **Real-Time Streaming:** WebSockets (`ws` at 10–20 Hz)
- **Validation:** Zod (`zod`)
- **Security:** Helmet, Express Rate Limiter, CORS, Role-Based Access Control (Admin / Operator)

---

## 📂 Modular Backend Architecture

```
dynamiczone-backend/  (mirrored at /server)
├── config/
│   └── database.js               # Supabase PostgreSQL client & resilient local store
├── controllers/
│   ├── dashboardController.js    # /api/dashboard/overview
│   ├── machineController.js      # /api/machine (status, configuration)
│   ├── sensorController.js       # /api/sensors (readings, latest, history)
│   ├── alertController.js        # /api/alerts (list, active, status patch)
│   ├── eventController.js        # /api/events (state transitions history)
│   ├── deviceController.js       # /api/devices (ESP32 heartbeat & status)
│   ├── analyticsController.js    # /api/analytics (KPIs, response time, Recharts data)
│   └── resetController.js        # /api/reset (authorized manual restart workflow)
├── routes/
│   ├── dashboardRoutes.js
│   ├── machineRoutes.js
│   ├── sensorRoutes.js
│   ├── alertRoutes.js
│   ├── eventRoutes.js
│   ├── deviceRoutes.js
│   ├── analyticsRoutes.js
│   └── resetRoutes.js
├── services/
│   ├── websocketService.js       # WebSocket connection manager & broadcast engine
│   ├── machineService.js         # Machine state & threshold validation
│   ├── sensorService.js          # ESP32 telemetry ingestion & safety interlock engine
│   ├── alertService.js           # Multi-tier alert classification and audit logging
│   └── analyticsService.js       # Measured response time, MTTC, and compliance metrics
├── middleware/
│   ├── authMiddleware.js         # Supabase JWT token verification & ESP32 API key check
│   ├── roleMiddleware.js         # Role-Based Access Control (Admin vs Operator)
│   ├── validationMiddleware.js   # Zod request payload schema enforcement
│   └── errorMiddleware.js        # Centralized error handler & 404 responder
├── utils/
│   ├── zoneCalculator.js         # Adaptive safety zone computation & validation
│   └── responseHandler.js        # Standardized JSON response envelope
├── database/
│   └── schema.sql                # Complete 8-table Supabase PostgreSQL schema with RLS
├── test_suite.js                 # 10-Scenario automated verification suite
├── server.js                     # Express entry point
├── package.json
└── .env.example
```

---

## 🗄️ Database Design (8 PostgreSQL Tables)

1. **`users`**: UUID PK, `full_name`, `email`, `role` (`Admin` / `Operator`), `created_at`.
2. **`machines`**: UUID PK, `machine_name`, `machine_code`, `operating_state`, `machine_status` (`RUNNING`, `STOPPED`, `INTERLOCKED`, `UNKNOWN`), `normal_distance`, `warning_distance`, `restricted_distance`, `created_at`, `updated_at`.
   - *Constraint:* `CHECK (restricted_distance < warning_distance AND warning_distance <= normal_distance)`.
3. **`devices`**: UUID PK, `device_code`, `device_name`, `machine_id`, `device_status` (`CONNECTED`, `DISCONNECTED`, `FAULT`), `firmware_version`, `last_seen`.
4. **`sensor_readings`**: UUID PK, `device_id`, `machine_id`, `distance_cm`, `detected_zone` (`NORMAL`, `WARNING`, `RESTRICTED`, `ERROR`), `sensor_status`, `timestamp`.
   - *Retention Policy:* Purges raw high-frequency readings older than 7 days via `purge_expired_sensor_readings()`.
5. **`alerts`**: UUID PK, `machine_id`, `device_id`, `alert_type`, `severity` (`INFO`, `WARNING`, `CRITICAL`), `description`, `alert_status`, `timestamp`.
6. **`machine_events`**: UUID PK, `machine_id`, `previous_status`, `current_status`, `event_reason`, `timestamp`.
7. **`reset_logs`**: UUID PK, `machine_id`, `operator_id`, `safety_condition`, `reset_status` (`APPROVED`, `REJECTED`), `reset_timestamp`.
8. **`performance_metrics`**: UUID PK, `machine_id`, `detection_accuracy`, `response_time_ms`, `false_alarm_count`, `missed_detection_count`, `interlock_success_rate`, `evaluation_period`.

---

## 🔌 API Reference & Sample Payloads

### 1. Sensor Telemetry Ingestion (ESP32 -> Backend)
**`POST /api/sensors/readings`**
- *Headers:* `x-device-api-key: dzt_esp32_hw_sec_token_2026`
- *Request Body:*
```json
{
  "device_id": "ESP32-001",
  "machine_id": "MACHINE-001",
  "distance_cm": 25,
  "detected_zone": "RESTRICTED",
  "sensor_status": "ACTIVE",
  "timestamp": "2026-11-30T10:30:00Z"
}
```
- *Response (201 Created):*
```json
{
  "success": true,
  "message": "Sensor telemetry processed and recorded successfully.",
  "data": {
    "reading_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "distance_cm": 25,
    "detected_zone": "RESTRICTED",
    "machine_status": "STOPPED",
    "timestamp": "2026-11-30T10:30:00Z"
  }
}
```

### 2. Dashboard Overview
**`GET /api/dashboard/overview`**
- *Response (200 OK):*
```json
{
  "success": true,
  "data": {
    "machine": {
      "machine_id": "c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33",
      "machine_name": "Machine 01 (CNC Milling Cell)",
      "machine_status": "RUNNING"
    },
    "current_distance_cm": 100,
    "current_safety_zone": "NORMAL",
    "esp32_device": {
      "device_code": "ESP32-001",
      "device_status": "CONNECTED",
      "is_online": true
    },
    "active_alerts_count": 0,
    "total_machine_stops": 3
  }
}
```

### 3. Machine Configuration Update (Admin Only)
**`PUT /api/machine/configuration`**
- *Headers:* `x-user-role: Admin` (or Bearer Token with Admin claim)
- *Request Body:*
```json
{
  "machine_id": "MACHINE-001",
  "warning_distance": 55,
  "restricted_distance": 30
}
```
- *Validation Rule:* Restricted distance **must be strictly less than** warning distance. Attempting `restricted >= warning` returns `400 Bad Request`.
- *Role Check:* Attempting without Admin role returns `403 Forbidden`.

### 4. Manual Interlock Reset Request
**`POST /api/reset/request`**
- *Request Body:*
```json
{
  "machine_id": "MACHINE-001",
  "operator_name": "Lead Safety Officer"
}
```
- **Anti-Bypass Safety Enforcement:**
  - If current distance is within restricted zone (`distance <= 30 cm`):
    Returns **`400 Bad Request`** with code `RESET_INHIBITED_HAZARD_PRESENT` and records `REJECTED` in `reset_logs`.
  - If distance is clear (`distance > 30 cm`):
    Returns **`200 OK`**, re-arms machine to `RUNNING`, and records `APPROVED` in `reset_logs`.

---

## 🧪 Automated 10-Scenario Test Suite

To run the verification suite covering all mandatory requirements:

```cmd
cd d:\miniproject\server
node test_suite.js
```

### Verified Test Results
```
[Scenario 1]: Normal distance reading received successfully
  ✓ [PASS] TEST 1: Normal reading (100 cm) ingested and tagged as NORMAL
[Scenario 2]: Warning-zone reading received and stored
  ✓ [PASS] TEST 2: Warning-zone reading (45 cm) received, stored, and warning alert logged
[Scenario 3]: Restricted-zone event recorded
  ✓ [PASS] TEST 3: Restricted-zone event (25 cm) recorded with CRITICAL priority
[Scenario 4]: Automatic machine-stop event recorded from the ESP32
  ✓ [PASS] TEST 4: Machine status transitioned to STOPPED and logged in machine_events
[Scenario 5]: Person moves away but machine remains stopped
  ✓ [PASS] TEST 5: Person backed away (110 cm) but machine remains safely STOPPED awaiting manual reset
[Scenario 6]: Manual reset event recorded
  ✓ [PASS] TEST 6: Manual reset audit logged; properly inhibited during hazard and approved after clearance
[Scenario 7]: ESP32 disconnects
  ✓ [PASS] TEST 7: Sensor disconnection triggered immediate fail-safe stop and SENSOR_FAULT alert
[Scenario 8]: Dashboard receives live updates via WebSocket
  ✓ [PASS] TEST 8: Dashboard received real-time WebSocket telemetry push without polling
[Scenario 9]: Database connection temporarily fails (Resilient Fallback)
  ✓ [PASS] TEST 9: System seamlessly operates with resilient local store during DB offline state
[Scenario 10]: Unauthorized user attempts to change machine configuration
  ✓ [PASS] TEST 10: RBAC enforced: Operator blocked (403), Admin allowed (200), Inconsistent zones rejected (400)

VERIFICATION RESULTS: 10 PASSED / 0 FAILED
```
