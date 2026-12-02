import React from 'react';
import {
  Info,
  CheckCircle2,
  Cpu,
  Radio,
  Zap,
  Sliders,
  Volume2,
  Layers,
  ArrowRight,
  ShieldCheck,
  Code2,
  FileText
} from 'lucide-react';

export const AboutPage = () => {
  const objectives = [
    { id: 1, title: 'Proximity Detection', desc: 'Detect a person\'s physical distance from the machine using high-frequency acoustic echolocation via HC-SR04.' },
    { id: 2, title: 'Local Edge Processing', desc: 'Process distance calculations and zone threshold logic locally on the ESP32 microcontroller with sub-15ms deterministic reaction time.' },
    { id: 3, title: 'Adaptive Audio-Visual Warnings', desc: 'Generate multi-tier warnings (Green/Yellow/Red LEDs and pulsing active buzzer) when a worker approaches danger perimeter.' },
    { id: 4, title: 'Automated Machine Interlock', desc: 'Demonstrate automated machine stopping through an electromechanical relay module cutting DC motor power upon restricted zone intrusion.' },
    { id: 5, title: 'Safe Manual Reset Protocol', desc: 'Provide a fail-safe manual reset mechanism that strictly inhibits restarts until the worker has fully cleared the restricted hazard zone.' },
    { id: 6, title: 'Digital Twin Web Dashboard', desc: 'Stream real-time telemetry, spatial twin visualization, incident auditing, and Recharts analytics via REST and WebSockets.' }
  ];

  const hardwareComponents = [
    {
      name: 'ESP32 DevKit V1',
      role: 'Edge Microcontroller Core',
      specs: 'Tensilica Xtensa Dual-Core 32-bit LX6 @ 240 MHz, integrated 802.11 b/g/n Wi-Fi & BLE, 520 KB SRAM.',
      gpio: 'Core CPU',
      voltage: '3.3V Logic / 5V Vin'
    },
    {
      name: 'HC-SR04 Ultrasonic Sensor',
      role: 'Worker Distance Ranging',
      specs: 'Operating frequency 40 kHz, 2 cm to 400 cm range, 3 mm resolution, 15° measuring angle.',
      gpio: 'Trigger: GPIO 5 | Echo: GPIO 18',
      voltage: '5V VCC'
    },
    {
      name: '5V Single-Channel Relay Module',
      role: 'Automated Machine Interlock',
      specs: 'Optocoupler isolation, 10A 250VAC / 10A 30VDC contact rating, Normally Open (NO) machine loop.',
      gpio: 'Signal: GPIO 26',
      voltage: '5V VCC'
    },
    {
      name: '12V / 5V DC Motor',
      role: 'Machine Spindle Simulation',
      specs: 'Simulates industrial rotating saw, drill, or conveyor spindle; stops instantly when relay opens.',
      gpio: 'Switched via Relay Contact',
      voltage: 'Independent Power'
    },
    {
      name: 'Active Piezo Buzzer',
      role: 'Acoustic Hazard Warning',
      specs: 'Continuous 85 dB audible alarm, pulsed in warning zone, solid rapid siren in restricted zone.',
      gpio: 'Positive: GPIO 19',
      voltage: '3.3V / 5V'
    },
    {
      name: 'Green & Red Indicator LEDs',
      role: 'Visual Status Annunciation',
      specs: 'Green LED (Safe running), Yellow LED (Approach caution), Red LED (Emergency interlock stop).',
      gpio: 'Green: GPIO 21 | Yellow: GPIO 22 | Red: GPIO 23',
      voltage: '3.3V via 220Ω'
    },
    {
      name: 'Momentary Push Button',
      role: 'Manual Interlock Reset',
      specs: 'Hardware push button with internal pull-up and software debouncing for authorized restart.',
      gpio: 'Signal: GPIO 4',
      voltage: 'Internal Pull-Up'
    },
    {
      name: 'SPST Toggle Switch',
      role: 'Machine Power Enable',
      specs: 'Simulates operator master machine on/off switch; monitored by ESP32 interrupt pin.',
      gpio: 'Signal: GPIO 15',
      voltage: 'Digital Input'
    }
  ];

  return (
    <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Hero Overview */}
      <div
        className="card"
        style={{
          backgroundColor: 'var(--color-deep-teal)',
          color: '#ffffff',
          padding: '2.5rem',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ maxWidth: '820px', position: 'relative', zIndex: 2 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'rgba(255, 255, 255, 0.12)',
              color: '#5eead4',
              padding: '0.35rem 0.85rem',
              borderRadius: '9999px',
              fontSize: '0.8rem',
              fontWeight: 700,
              marginBottom: '1rem'
            }}
          >
            <ShieldCheck size={16} />
            <span>Industrial IoT Worker Safety Monitoring • DynamicZone-Twin</span>
          </div>

          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, lineHeight: 1.25, letterSpacing: '-0.02em', marginBottom: '1rem' }}>
            An Edge-Intelligent IoT Worker Safety System with Adaptive Warning Zones and Automated Machine Interlock
          </h1>

          <p style={{ fontSize: '0.95rem', color: '#ccfbf1', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            DynamicZone-Twin provides a real-time cyber-physical safety shield around dangerous industrial machinery.
            By computing the distance of personnel in real-time, the system categorizes proximity into Normal, Warning, and Restricted zones, executing immediate automated hardware relay cutoffs if a worker breaches the danger radius.
          </p>

          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.825rem', color: '#99f6e4' }}>
            <div><strong>Microcontroller:</strong> ESP32 DevKit V1</div>
            <div><strong>Sensing:</strong> HC-SR04 Ultrasonic (40 kHz)</div>
            <div><strong>Interlock Response:</strong> &lt; 15 ms Relay Cutoff</div>
            <div><strong>Telemetry:</strong> WebSockets &amp; RESTful API</div>
          </div>
        </div>
      </div>

      {/* Project Objectives (Requirement 12: 6 Objectives) */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <CheckCircle2 size={20} color="var(--color-emerald)" />
            <span>Project Objectives (6 Core Pillars)</span>
          </div>
        </div>

        <div className="grid-3">
          {objectives.map((obj) => (
            <div
              key={obj.id}
              style={{
                padding: '1.125rem',
                backgroundColor: '#ffffff',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-warm-cream-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-turquoise)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 800
                  }}
                >
                  {obj.id}
                </span>
                <span style={{ fontWeight: 800, color: 'var(--color-deep-teal)', fontSize: '0.9rem' }}>
                  {obj.title}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-forest-muted)', lineHeight: 1.5 }}>
                {obj.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* System Architecture Flow Diagram */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Layers size={20} color="var(--color-deep-teal)" />
            <span>System Architecture & Telemetry Pipeline</span>
          </div>
        </div>

        <div
          style={{
            padding: '1.75rem',
            backgroundColor: '#ffffff',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-warm-cream-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            overflowX: 'auto'
          }}
        >
          {/* Node 1: HC-SR04 */}
          <div style={{ minWidth: '160px', padding: '1rem', backgroundColor: 'var(--color-warm-cream)', borderRadius: 'var(--radius-md)', border: '2px solid var(--color-warm-cream-border)', textAlign: 'center' }}>
            <Radio size={24} color="var(--color-turquoise)" style={{ margin: '0 auto 6px auto' }} />
            <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--color-deep-teal)' }}>HC-SR04 Sensor</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-forest-muted)', marginTop: '2px' }}>Acoustic Echo Ranging (2-400cm)</div>
          </div>

          <ArrowRight size={24} color="var(--color-turquoise)" style={{ flexShrink: 0 }} />

          {/* Node 2: ESP32 Edge */}
          <div style={{ minWidth: '180px', padding: '1rem', backgroundColor: 'var(--color-deep-teal)', color: '#ffffff', borderRadius: 'var(--radius-md)', textAlign: 'center', boxShadow: 'var(--shadow-md)' }}>
            <Cpu size={24} color="#5eead4" style={{ margin: '0 auto 6px auto' }} />
            <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>ESP32 Edge Brain</div>
            <div style={{ fontSize: '0.7rem', color: '#a7f3d0', marginTop: '2px' }}>Zone Decision Logic &lt;15ms cutoff</div>
          </div>

          <ArrowRight size={24} color="var(--color-turquoise)" style={{ flexShrink: 0 }} />

          {/* Node 3: Actuators */}
          <div style={{ minWidth: '170px', padding: '1rem', backgroundColor: 'var(--color-warm-cream)', borderRadius: 'var(--radius-md)', border: '2px solid var(--color-warm-cream-border)', textAlign: 'center' }}>
            <Zap size={24} color="var(--color-coral)" style={{ margin: '0 auto 6px auto' }} />
            <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--color-deep-teal)' }}>Relay &amp; DC Motor</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-forest-muted)', marginTop: '2px' }}>Automated Motor Halt &amp; Buzzer</div>
          </div>

          <ArrowRight size={24} color="var(--color-turquoise)" style={{ flexShrink: 0 }} />

          {/* Node 4: Web Twin */}
          <div style={{ minWidth: '170px', padding: '1rem', backgroundColor: 'var(--color-turquoise)', color: '#ffffff', borderRadius: 'var(--radius-md)', textAlign: 'center', boxShadow: 'var(--shadow-md)' }}>
            <ShieldCheck size={24} color="#ffffff" style={{ margin: '0 auto 6px auto' }} />
            <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>Web Digital Twin</div>
            <div style={{ fontSize: '0.7rem', color: '#ccfbf1', marginTop: '2px' }}>React Dashboard + WebSockets</div>
          </div>
        </div>
      </div>

      {/* Hardware Components & Pinout Table (Requirement 12) */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Cpu size={20} color="var(--color-deep-teal)" />
            <span>Hardware Components & ESP32 Pinout Wiring Guide</span>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-warm-cream-card)', borderBottom: '2px solid var(--color-warm-cream-border)', color: 'var(--color-forest-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>COMPONENT</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>SYSTEM ROLE</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>ESP32 GPIO CONNECTION</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>OPERATING VOLTAGE</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>TECHNICAL SPECIFICATIONS</th>
              </tr>
            </thead>
            <tbody>
              {hardwareComponents.map((comp, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--color-warm-cream-border)', backgroundColor: idx % 2 === 0 ? '#ffffff' : 'transparent' }}>
                  <td style={{ padding: '0.875rem 1rem', fontWeight: 800, color: 'var(--color-deep-teal)' }}>
                    {comp.name}
                  </td>
                  <td style={{ padding: '0.875rem 1rem', fontWeight: 600, color: 'var(--color-turquoise)' }}>
                    {comp.role}
                  </td>
                  <td style={{ padding: '0.875rem 1rem', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    {comp.gpio}
                  </td>
                  <td style={{ padding: '0.875rem 1rem', color: 'var(--color-forest-muted)' }}>
                    {comp.voltage}
                  </td>
                  <td style={{ padding: '0.875rem 1rem', color: 'var(--color-forest-text)' }}>
                    {comp.specs}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
