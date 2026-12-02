import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

const SafetyContext = createContext(null);

export const SafetyProvider = ({ children }) => {
  // Authentication State
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('dzt_user');
    return saved ? JSON.parse(saved) : null;
  });

  // System Core State
  const [state, setState] = useState({
    distance: 100,
    previousDistance: 100,
    zone: 'NORMAL',
    warningThreshold: 50,
    restrictedThreshold: 30,
    machineStatus: 'RUNNING',
    relayStatus: 'ENERGIZED',
    buzzerStatus: 'OFF',
    machineSwitch: 'ON',
    operatingMode: 'AUTOMATIC',
    resetRequired: false,
    systemStatus: 'ONLINE',
    sensorConnected: true,
    esp32Connected: false,
    esp32Metadata: {
      ip: '192.168.1.145',
      mac: '24:0A:C4:58:9B:10',
      firmware: 'v1.4.2-edge',
      rssi: -58,
      freeHeap: 184320,
      uptimeSec: 3600,
      lastPing: new Date().toISOString()
    },
    sensorMetrics: {
      model: 'HC-SR04 Ultrasonic Rangefinder',
      pingEchoDurationUs: 5830,
      temperatureCompC: 22.5,
      jitterMm: 1.8,
      healthScore: 98,
      sampleRateHz: 20
    },
    warningEventsCount: 14,
    emergencyStopsCount: 3,
    totalUptimeMinutes: 480,
    lastUpdated: new Date().toISOString(),
    demoMode: true,
    activeScenario: 'NORMAL'
  });

  const [alerts, setAlerts] = useState([]);
  const [distanceHistory, setDistanceHistory] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [audioAlertEnabled, setAudioAlertEnabled] = useState(true);
  const [isWalkSimulating, setIsWalkSimulating] = useState(false);

  const wsRef = useRef(null);
  const audioCtxRef = useRef(null);
  const beepIntervalRef = useRef(null);
  const walkSimRef = useRef(null);

  // Initialize Web Audio API for industrial acoustic feedback
  const playBeep = useCallback((freq = 880, duration = 0.15) => {
    if (!audioAlertEnabled) return;
    try {
      if (!audioCtxRef.current) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtxRef.current = new AudioContext();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play exception:', e);
    }
  }, [audioAlertEnabled]);

  // Audio buzzer control loop based on zone state
  useEffect(() => {
    if (beepIntervalRef.current) {
      clearInterval(beepIntervalRef.current);
      beepIntervalRef.current = null;
    }

    if (state.buzzerStatus === 'ON' && audioAlertEnabled) {
      if (state.zone === 'RESTRICTED' || state.zone === 'ERROR') {
        // High frequency urgent rapid alarm
        beepIntervalRef.current = setInterval(() => {
          playBeep(1200, 0.12);
        }, 220);
      } else if (state.zone === 'WARNING') {
        // Moderate caution pulsing chime
        beepIntervalRef.current = setInterval(() => {
          playBeep(750, 0.2);
        }, 650);
      }
    }

    return () => {
      if (beepIntervalRef.current) {
        clearInterval(beepIntervalRef.current);
      }
    };
  }, [state.buzzerStatus, state.zone, audioAlertEnabled, playBeep]);

  // Normalize backend alert schema to unified UI object
  const normalizeAlert = (a) => ({
    id: a.alert_id || a.id,
    type: a.alert_type || a.type || 'SAFETY_EVENT',
    title: a.title || a.alert_type || 'Safety Notification',
    description: a.description || '',
    severity: a.severity || 'INFO',
    status: a.alert_status || a.status || 'ACTIVE',
    acknowledged: a.acknowledged !== undefined ? a.acknowledged : (a.alert_status === 'ACKNOWLEDGED' || a.alert_status === 'RESOLVED'),
    timestamp: a.timestamp || new Date().toISOString()
  });

  // Fetch initial system state via REST API
  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/status');
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setState(prev => ({ ...prev, ...json.data }));
          if (json.data.distanceHistory) {
            setDistanceHistory(json.data.distanceHistory);
          }
        }
      }
      // Also fetch alerts
      const aRes = await fetch('/api/alerts?limit=50');
      if (aRes.ok) {
        const aJson = await aRes.json();
        if (aJson.success && aJson.data) {
          setAlerts(aJson.data.map(normalizeAlert));
        }
      }
    } catch (err) {
      console.warn('Backend REST poll offline/starting:', err);
    }
  };

  // Connect WebSocket for real-time telemetry stream
  useEffect(() => {
    fetchStatus();

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    let reconnectTimer = null;

    const connectWS = () => {
      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          setWsConnected(true);
          console.log('✓ Connected to DynamicZone-Twin telemetry WebSocket');
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'INIT_STATE' || msg.type === 'STATE_UPDATE') {
              setState(prev => ({ ...prev, ...msg.data }));
              if (msg.data.latestAlerts) {
                setAlerts(prev => {
                  const map = new Map();
                  msg.data.latestAlerts.map(normalizeAlert).forEach(a => map.set(a.id, a));
                  prev.forEach(a => map.set(a.id, a));
                  return Array.from(map.values()).slice(0, 50);
                });
              }
              if (msg.data.distanceHistory) {
                setDistanceHistory(msg.data.distanceHistory);
              }
            } else if (msg.type === 'TELEMETRY_UPDATE' && msg.data) {
              const { reading, machine, device } = msg.data;
              setState(prev => {
                const nextDist = reading ? Number(reading.distance_cm) : prev.distance;
                const nextZone = reading ? reading.detected_zone : (machine?.current_zone || prev.zone);
                const nextMachineStatus = machine ? machine.machine_status : prev.machineStatus;
                const nextWarn = machine?.warning_distance !== undefined ? Number(machine.warning_distance) : prev.warningThreshold;
                const nextRest = machine?.restricted_distance !== undefined ? Number(machine.restricted_distance) : prev.restrictedThreshold;
                const sensorOk = reading ? reading.sensor_status === 'ACTIVE' : (device ? device.sensor_status === 'ACTIVE' : prev.sensorConnected);

                return {
                  ...prev,
                  distance: nextDist,
                  zone: nextZone,
                  machineStatus: nextMachineStatus,
                  warningThreshold: nextWarn,
                  restrictedThreshold: nextRest,
                  relayStatus: nextMachineStatus === 'RUNNING' ? 'ENERGIZED' : 'DE_ENERGIZED',
                  buzzerStatus: (nextZone === 'WARNING' || nextZone === 'RESTRICTED' || nextZone === 'ERROR') ? 'ON' : 'OFF',
                  resetRequired: nextMachineStatus === 'STOPPED' || nextMachineStatus === 'INTERLOCKED',
                  sensorConnected: sensorOk,
                  esp32Connected: device ? device.device_status === 'CONNECTED' : prev.esp32Connected,
                  lastUpdated: msg.timestamp || new Date().toISOString()
                };
              });

              if (reading) {
                setDistanceHistory(prev => {
                  const t = new Date(reading.timestamp || Date.now());
                  const point = {
                    time: t.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                    distance: Number(reading.distance_cm),
                    zone: reading.detected_zone
                  };
                  return [...prev.slice(-39), point];
                });
              }
            } else if (msg.type === 'NEW_ALERT' && msg.data) {
              const normalized = normalizeAlert(msg.data);
              setAlerts(prev => [normalized, ...prev.filter(a => a.id !== normalized.id).slice(0, 49)]);
              if (normalized.severity === 'WARNING') {
                setState(prev => ({ ...prev, warningEventsCount: prev.warningEventsCount + 1 }));
              } else if (normalized.severity === 'CRITICAL') {
                setState(prev => ({ ...prev, emergencyStopsCount: prev.emergencyStopsCount + 1 }));
              }
            }
          } catch (e) {
            console.error('Error parsing WS message:', e);
          }
        };

        ws.onclose = () => {
          setWsConnected(false);
          reconnectTimer = setTimeout(connectWS, 2500);
        };

        ws.onerror = () => {
          setWsConnected(false);
        };
      } catch (err) {
        console.warn('WS Init failed:', err);
        reconnectTimer = setTimeout(connectWS, 3000);
      }
    };

    connectWS();

    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  // Continuous Walk-in Demonstration Simulation
  useEffect(() => {
    if (!isWalkSimulating) {
      if (walkSimRef.current) clearInterval(walkSimRef.current);
      return;
    }

    let current = state.distance || 120;
    let direction = -1; // -1 approaching machine, 1 walking away

    walkSimRef.current = setInterval(() => {
      current += direction * 3;
      if (current <= 22) {
        current = 22;
        // Pause briefly in restricted, then walk back
        setTimeout(() => { direction = 1; }, 2000);
      } else if (current >= 130) {
        current = 130;
        setTimeout(() => { direction = -1; }, 2000);
      }
      setDistance(Math.round(current));
    }, 400);

    return () => {
      if (walkSimRef.current) clearInterval(walkSimRef.current);
    };
  }, [isWalkSimulating]);

  // Actions
  const setDistance = async (dist) => {
    try {
      await fetch('/api/demo/distance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ distance: Number(dist) })
      });
    } catch (e) {
      // Local fallback if server paused
      setState(prev => ({ ...prev, distance: Number(dist) }));
    }
  };

  const setScenario = async (scenario) => {
    try {
      await fetch('/api/demo/scenario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario })
      });
    } catch (e) {
      console.warn('Scenario dispatch error:', e);
    }
  };

  const manualReset = async (operatorName = user?.name || 'Authorized Operator') => {
    try {
      const res = await fetch('/api/machine/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operatorName })
      });
      const data = await res.json();
      return data;
    } catch (err) {
      return { success: false, message: 'Reset request network error.' };
    }
  };

  const toggleMachine = async () => {
    try {
      const res = await fetch('/api/machine/toggle', { method: 'POST' });
      return await res.json();
    } catch (err) {
      return { success: false, message: 'Machine toggle error.' };
    }
  };

  const toggleSensorFault = async () => {
    try {
      const res = await fetch('/api/demo/sensor-toggle', { method: 'POST' });
      return await res.json();
    } catch (err) {
      return { success: false, message: 'Sensor toggle error.' };
    }
  };

  const updateSettings = async (settings) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: 'Settings update failed.' };
    }
  };

  const acknowledgeAlert = async (id = 'ALL') => {
    try {
      await fetch('/api/alerts/acknowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      setAlerts(prev => prev.map(a => id === 'ALL' || a.id === id ? { ...a, acknowledged: true } : a));
    } catch (e) {
      console.warn('Acknowledge failed:', e);
    }
  };

  const clearAlerts = async () => {
    try {
      await fetch('/api/alerts/clear', { method: 'DELETE' });
      setAlerts(prev => prev.filter(a => a.severity === 'CRITICAL' && a.status === 'ACTIVE'));
    } catch (e) {
      console.warn('Clear alerts error:', e);
    }
  };

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('dzt_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('dzt_user');
  };

  return (
    <SafetyContext.Provider
      value={{
        state,
        alerts,
        distanceHistory,
        wsConnected,
        audioAlertEnabled,
        setAudioAlertEnabled,
        isWalkSimulating,
        setIsWalkSimulating,
        user,
        login,
        logout,
        setDistance,
        setScenario,
        manualReset,
        toggleMachine,
        toggleSensorFault,
        updateSettings,
        acknowledgeAlert,
        clearAlerts
      }}
    >
      {children}
    </SafetyContext.Provider>
  );
};

export const useSafety = () => {
  const context = useContext(SafetyContext);
  if (!context) throw new Error('useSafety must be used within SafetyProvider');
  return context;
};
