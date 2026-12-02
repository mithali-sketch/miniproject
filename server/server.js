import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

// Config & Services
import { initWebSocket, broadcastTelemetry } from './services/websocketService.js';
import { db } from './config/database.js';
import { machineService } from './services/machineService.js';
import { sensorService } from './services/sensorService.js';
import { alertService } from './services/alertService.js';

// Modular Routes
import dashboardRoutes from './routes/dashboardRoutes.js';
import machineRoutes from './routes/machineRoutes.js';
import sensorRoutes from './routes/sensorRoutes.js';
import alertRoutes from './routes/alertRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import deviceRoutes from './routes/deviceRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import resetRoutes from './routes/resetRoutes.js';

// Middlewares
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

// ----------------------------------------------------------------------------
// SECURITY & GENERAL MIDDLEWARES
// ----------------------------------------------------------------------------
app.use(helmet({
  contentSecurityPolicy: false
}));

app.use(cors({
  origin: [CORS_ORIGIN, 'http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));

app.use(express.json({ limit: '1mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 2000,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    code: 'RATE_LIMIT_EXCEEDED',
    error: 'Too many requests from this client. Please slow down.'
  }
});
app.use('/api/', apiLimiter);

// ----------------------------------------------------------------------------
// INITIALIZE WEBSOCKET ENGINE
// ----------------------------------------------------------------------------
initWebSocket(server);

// ----------------------------------------------------------------------------
// PRIMARY MODULAR REST API ROUTES
// ----------------------------------------------------------------------------
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/machine', machineRoutes);
app.use('/api/sensors', sensorRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reset', resetRoutes);

// ----------------------------------------------------------------------------
// FRONTEND COMPATIBILITY ADAPTER ROUTES
// Ensures seamless React Digital Twin integration alongside modular endpoints
// ----------------------------------------------------------------------------

// GET /api/status -> Comprehensive digital twin state for React dashboard
app.get('/api/status', async (req, res, next) => {
  try {
    const machine = await machineService.getMachine();
    const readings = await db.find('sensor_readings', { machine_id: machine.machine_id });
    const latestReading = readings[0] || null;
    const currentDistance = latestReading ? Number(latestReading.distance_cm) : 100.0;
    const currentZone = machine.current_zone || (latestReading ? latestReading.detected_zone : 'NORMAL');

    const alerts = await db.find('alerts');
    const warningEvents = alerts.filter(a => a.severity === 'WARNING').length;
    const emergencyStops = alerts.filter(a => a.severity === 'CRITICAL').length;

    const devices = await db.find('devices', { machine_id: machine.machine_id });
    const device = devices[0] || null;
    const isOnline = Boolean(device?.last_seen && (Date.now() - new Date(device.last_seen).getTime() < 25000) && device.device_status === 'CONNECTED');
    const sensorConnected = (device?.sensor_status || latestReading?.sensor_status || 'ACTIVE') === 'ACTIVE';

    return res.json({
      success: true,
      data: {
        machineId: machine.machine_id,
        machineCode: machine.machine_code,
        machineName: machine.machine_name,
        distance: currentDistance,
        previousDistance: currentDistance,
        zone: currentZone,
        warningThreshold: Number(machine.warning_distance),
        restrictedThreshold: Number(machine.restricted_distance),
        machineStatus: machine.machine_status,
        relayStatus: machine.machine_status === 'RUNNING' ? 'ENERGIZED' : 'DE_ENERGIZED',
        buzzerStatus: (currentZone === 'WARNING' || currentZone === 'RESTRICTED' || currentZone === 'ERROR') ? 'ON' : 'OFF',
        machineSwitch: machine.operating_state === 'INACTIVE' ? 'OFF' : 'ON',
        operatingMode: machine.operating_state === 'ACTIVE' ? 'AUTOMATIC' : machine.operating_state,
        resetRequired: machine.machine_status === 'STOPPED' || machine.machine_status === 'INTERLOCKED',
        systemStatus: sensorConnected ? 'ONLINE' : 'DEGRADED',
        sensorConnected,
        esp32Connected: isOnline,
        esp32Metadata: {
          ip: '192.168.1.145',
          mac: '24:0A:C4:58:9B:10',
          firmware: device?.firmware_version || 'v1.4.2-edge',
          rssi: -58,
          freeHeap: 184320,
          uptimeSec: 3600,
          lastPing: device?.last_seen || new Date().toISOString()
        },
        sensorMetrics: {
          model: 'HC-SR04 Ultrasonic Rangefinder',
          pingEchoDurationUs: sensorConnected ? Math.round(currentDistance * 58) : 0,
          temperatureCompC: 22.5,
          jitterMm: 1.8,
          healthScore: sensorConnected ? 98 : 0,
          sampleRateHz: 20
        },
        warningEventsCount: warningEvents,
        emergencyStopsCount: emergencyStops,
        totalUptimeMinutes: 480,
        lastUpdated: machine.updated_at || new Date().toISOString(),
        demoMode: true,
        activeScenario: currentZone,
        distanceHistory: readings.slice(0, 30).reverse().map(r => ({
          time: new Date(r.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          distance: Number(r.distance_cm),
          zone: r.detected_zone,
          thresholdWarn: Number(machine.warning_distance),
          thresholdRestricted: Number(machine.restricted_distance)
        }))
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/sensor/distance -> Real-time distance and history stream
app.get('/api/sensor/distance', async (req, res, next) => {
  try {
    const machine = await machineService.getMachine();
    const readings = await db.find('sensor_readings', { machine_id: machine.machine_id });
    const latest = readings[0] || { distance_cm: 100, detected_zone: 'NORMAL', sensor_status: 'ACTIVE', timestamp: new Date().toISOString() };

    return res.json({
      success: true,
      data: {
        distance: Number(latest.distance_cm),
        unit: 'cm',
        zone: latest.detected_zone,
        connected: latest.sensor_status === 'ACTIVE',
        timestamp: latest.timestamp,
        history: readings.slice(0, 20).reverse().map(r => ({
          time: new Date(r.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          distance: Number(r.distance_cm),
          zone: r.detected_zone
        }))
      }
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/alerts/acknowledge -> Acknowledge one or all alerts
app.post('/api/alerts/acknowledge', async (req, res, next) => {
  try {
    const { id } = req.body;
    if (id === 'ALL') {
      const all = await db.find('alerts');
      for (const a of all) {
        if (a.alert_status === 'ACTIVE') {
          await alertService.updateStatus(a.alert_id, 'ACKNOWLEDGED');
        }
      }
    } else if (id) {
      await alertService.updateStatus(id, 'ACKNOWLEDGED');
    }
    broadcastTelemetry({ event: 'ALERTS_UPDATED' });
    return res.json({ success: true, message: 'Alerts acknowledged.' });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/alerts/clear -> Clear resolved / non-critical alerts
app.delete('/api/alerts/clear', async (req, res, next) => {
  try {
    await db.remove('alerts', (a) => !(a.severity === 'CRITICAL' && a.alert_status === 'ACTIVE'));
    broadcastTelemetry({ event: 'ALERTS_UPDATED' });
    return res.json({ success: true, message: 'Non-critical alerts cleared.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/machine/toggle -> Toggle machine operating switch (honors interlock!)
app.post('/api/machine/toggle', async (req, res, next) => {
  try {
    const machine = await machineService.getMachine();
    const readings = await db.find('sensor_readings', { machine_id: machine.machine_id });
    const latest = readings[0] || null;
    const currentDistance = latest ? Number(latest.distance_cm) : 100.0;

    if (machine.operating_state === 'INACTIVE') {
      if (machine.machine_status === 'INTERLOCKED' || currentDistance <= Number(machine.restricted_distance)) {
        await db.update('machines', { machine_id: machine.machine_id }, { operating_state: 'ACTIVE' });
        return res.json({
          success: false,
          message: 'Switch enabled, but safety interlock is active. Manual reset required after clearing zone.'
        });
      }
      await db.update('machines', { machine_id: machine.machine_id }, { operating_state: 'ACTIVE' });
      await machineService.transitionStatus(machine.machine_id, 'RUNNING', 'Operator switched machine ON.', 'Machine restarted');
    } else {
      await db.update('machines', { machine_id: machine.machine_id }, { operating_state: 'INACTIVE' });
      await machineService.transitionStatus(machine.machine_id, 'STOPPED', 'Operator switched machine OFF.', 'Machine stopped manually');
    }

    const updated = await machineService.getMachine(machine.machine_id);
    broadcastTelemetry({ event: 'MACHINE_TOGGLED', machine: updated });
    return res.json({
      success: true,
      machineSwitch: updated.operating_state === 'INACTIVE' ? 'OFF' : 'ON',
      machineStatus: updated.machine_status
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/machine/reset -> Routes directly to manual reset request
app.post('/api/machine/reset', (req, res, next) => {
  req.body = {
    ...req.body,
    reset_source: req.body?.reset_source || 'DASHBOARD'
  };
  req.url = '/request';
  resetRoutes(req, res, next);
});

// POST /api/settings -> Updates machine configuration
app.post('/api/settings', async (req, res) => {
  try {
    const { warningThreshold, restrictedThreshold, operatingMode } = req.body;
    const machine = await machineService.getMachine();

    const mappedState = operatingMode === 'AUTOMATIC' ? 'ACTIVE'
      : (operatingMode === 'MAINTENANCE' ? 'MAINTENANCE' : undefined);

    const updated = await machineService.updateConfiguration(machine.machine_id, {
      warning_distance: warningThreshold !== undefined ? Number(warningThreshold) : undefined,
      restricted_distance: restrictedThreshold !== undefined ? Number(restrictedThreshold) : undefined,
      operating_state: mappedState
    });

    return res.json({
      success: true,
      message: 'Configuration updated and verified.',
      data: {
        warningThreshold: Number(updated.warning_distance),
        restrictedThreshold: Number(updated.restricted_distance),
        operatingMode: updated.operating_state
      }
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

// POST /api/telemetry -> Direct ESP32 legacy/short telemetry endpoint adapter
app.post('/api/telemetry', async (req, res, next) => {
  try {
    const { device_id = 'ESP32-001', machine_id = 'DZ-001', distance, distance_cm, sensor_status = 'ACTIVE' } = req.body;
    const dist = distance_cm !== undefined ? Number(distance_cm) : Number(distance);
    const result = await sensorService.ingestReading({
      device_id,
      machine_id,
      distance_cm: dist,
      sensor_status
    });
    return res.json({
      success: true,
      interlockState: {
        zone: result.detected_zone,
        machineStatus: result.machine_status,
        relayStatus: result.machine_status === 'RUNNING' ? 'ENERGIZED' : 'DE_ENERGIZED',
        buzzerStatus: (result.detected_zone === 'WARNING' || result.detected_zone === 'RESTRICTED') ? 'ON' : 'OFF',
        resetRequired: result.machine_status === 'INTERLOCKED' || result.machine_status === 'STOPPED'
      }
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/demo/distance & /api/demo/scenario -> Ingest simulated reading
app.post('/api/demo/distance', async (req, res, next) => {
  try {
    const { distance } = req.body;
    const machine = await machineService.getMachine();
    const result = await sensorService.ingestReading({
      device_id: 'ESP32-001',
      machine_id: machine.machine_id,
      distance_cm: Number(distance),
      sensor_status: 'ACTIVE'
    });
    return res.json({ success: true, distance: result.distance_cm, zone: result.detected_zone });
  } catch (err) {
    next(err);
  }
});

app.post('/api/demo/scenario', async (req, res, next) => {
  try {
    const { scenario } = req.body;
    const machine = await machineService.getMachine();
    let targetDist = 100;
    if (scenario === 'NORMAL') targetDist = 100;
    else if (scenario === 'WARNING') targetDist = 50;
    else if (scenario === 'RESTRICTED') targetDist = 25;
    else if (scenario === 'CLEARED' || scenario === 'RETURN') targetDist = 120;

    const result = await sensorService.ingestReading({
      device_id: 'ESP32-001',
      machine_id: machine.machine_id,
      distance_cm: targetDist,
      sensor_status: 'ACTIVE'
    });

    return res.json({
      success: true,
      scenario,
      state: {
        distance: result.distance_cm,
        zone: result.detected_zone,
        machineStatus: result.machine_status
      }
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/demo/sensor-toggle', async (req, res, next) => {
  try {
    const machine = await machineService.getMachine();
    const latest = await sensorService.getLatestReading(machine.machine_id);
    const newStatus = latest?.sensor_status === 'ACTIVE' ? 'DISCONNECTED' : 'ACTIVE';

    await sensorService.ingestReading({
      device_id: 'ESP32-001',
      machine_id: machine.machine_id,
      distance_cm: latest ? Number(latest.distance_cm) : 100,
      sensor_status: newStatus
    });

    return res.json({
      success: true,
      sensorConnected: newStatus === 'ACTIVE',
      message: newStatus === 'ACTIVE' ? 'Sensor reconnected' : 'Sensor disconnected (Simulated fault)'
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/export/csv -> Direct CSV export of safety alerts
app.get('/api/export/csv', async (req, res, next) => {
  try {
    const alerts = await db.find('alerts');
    const header = 'AlertID,Type,Severity,Timestamp,Description,Status\n';
    const rows = alerts.map(a =>
      `"${a.alert_id}","${a.alert_type}","${a.severity}","${a.timestamp}","${(a.description || '').replace(/"/g, '""')}","${a.alert_status}"`
    ).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="dynamiczone-twin-safety-events.csv"');
    res.send(header + rows);
  } catch (err) {
    next(err);
  }
});

// ----------------------------------------------------------------------------
// GLOBAL ERROR HANDLING
// ----------------------------------------------------------------------------
app.use(notFoundHandler);
app.use(errorHandler);

// ----------------------------------------------------------------------------
// SERVER LAUNCH
// ----------------------------------------------------------------------------
server.listen(PORT, () => {
  console.log(`================================================================`);
  console.log(`  DynamicZone-Twin Industrial Safety Backend System Online     `);
  console.log(`  REST API Gateway  : http://localhost:${PORT}                  `);
  console.log(`  WebSocket Stream  : ws://localhost:${PORT}                    `);
  console.log(`  Database Provider : ${process.env.SUPABASE_URL ? 'Supabase PostgreSQL' : 'Resilient High-Speed Store'} `);
  console.log(`================================================================`);
});

export default app;
