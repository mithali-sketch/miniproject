# DynamicZone-Twin
### An Edge-Intelligent IoT Worker Safety System with Adaptive Warning Zones and Automated Machine Interlock

DynamicZone-Twin is an industrial-grade cyber-physical safety monitoring system and digital twin. It monitors personnel distance relative to high-hazard industrial machinery using an **ESP32 DevKit V1** microcontroller and an **HC-SR04 ultrasonic rangefinder**. When a worker approaches or enters hazardous proximity boundaries, the system provides multi-tier audio-visual warnings and triggers an automated hardware relay interlock to halt the machine.

---

## 🎨 Industrial UI Design & Color Palette

The interface is styled using a dedicated industrial palette:

| Element / Color | Hex Code | Purpose |
| :--- | :--- | :--- |
| **Deep Teal** | `#164E50` | Primary brand, sidebar background, high-contrast headings |
| **Soft Sage Green** | `#E8F0E9` | Main application background, soft ambient surface |
| **Warm Cream** | `#FFF8E8` | Dashboard cards, metric panels, modal containers |
| **Turquoise** | `#168C8C` | Primary buttons, active state toggles, highlight accents |
| **Muted Purple** | `#8272B5` | Secondary metadata badges, uptime statistics |
| **Emerald Green** | `#22A06B` | **Normal Zone** (> 50 cm), safe machine running state |
| **Amber Yellow** | `#F2A93B` | **Warning Zone** (30 - 50 cm), buzzer active caution |
| **Coral Red** | `#E65353` | **Restricted Zone** (< 30 cm), emergency stop interlock |
| **Deep Forest Text**| `#234343` | High-readability primary typography and labels |

---

## 🚀 Quick Start Commands (How to Run)

### 1. First-Time Setup (After Cloning from GitHub)
```bash
# 1. Install backend dependencies & configure environment
cd server
npm install
cp .env.example .env   # On Windows CMD: copy .env.example .env

# 2. Install frontend dependencies
cd ../client
npm install
```
*(Optional: To connect Supabase PostgreSQL, run `server/database/schema.sql` in your Supabase SQL Editor and add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to `server/.env`. Without them, the backend automatically uses its built-in resilient in-memory store for demo/testing.)*

### 2. One-Click Launch (Windows)
Double-click `run_all.bat` in the project root directory, or open a terminal:

```cmd
run_all.bat
```

### 3. Manual CLI Start

#### Start the Backend API & WebSocket Server
```cmd
cd server
npm run dev
```
*Backend runs on:* `http://localhost:5000` (WebSocket on `ws://localhost:5000`)

#### Start the Frontend React Client
```cmd
cd client
npm run dev
```
*Frontend runs on:* `http://localhost:3000`

---

## 🛡️ Three Safety Operating Zones

| Zone | Distance Radius | Hardware Behavior | Relay State | Buzzer State | Machine Motor |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **NORMAL ZONE** | `> 50 cm` | Safe operational condition | **ENERGIZED** | **OFF** | **RUNNING** |
| **WARNING ZONE** | `30 cm to 50 cm` | Worker approaching hazard | **ENERGIZED** | **PULSING ON** | **RUNNING** |
| **RESTRICTED ZONE** | `< 30 cm` | Critical hazard intrusion | **DE-ENERGIZED** | **RAPID ALARM** | **HALTED (INTERLOCK)** |

### 🔒 Safety Interlock Reset Protocol
- When the **Restricted Zone** is breached, the motor immediately halts and a software lockout engages.
- Even if the person backs away into the Normal Zone, the machine **remains STOPPED**.
- **Anti-Bypass Lockout:** The dashboard and hardware button **prohibit reset** while the worker is still inside the restricted zone (`distance <= 30 cm`).
- Once the worker evacuates to a safe distance (`> 30 cm`), the operator can execute an authorized **Manual Reset** via the confirmation dialog.

---

## 🧪 Interactive Demo Mode Scenarios

The system includes a dedicated **DEMO MODE toolbar** so the website can be fully evaluated and presented without physical hardware connected:

1. **Scenario 1: Normal Zone (100 cm)**
   - Distance: 100 cm | Status: NORMAL | Machine: RUNNING | Buzzer: OFF.
2. **Scenario 2: Warning Zone (50 cm)**
   - Distance: 50 cm | Status: WARNING | Machine: RUNNING | Buzzer: PULSING ON.
3. **Scenario 3: Restricted Zone (25 cm)**
   - Distance: 25 cm | Status: RESTRICTED | Machine: STOPPED | Emergency Interlock Cutoff.
4. **Scenario 4: Person Moves Away (120 cm)**
   - Distance: 120 cm | Status: NORMAL | Machine: STOPPED (Awaiting Manual Reset).
5. **Interactive Distance Range Slider:**
   - Drag the slider from 10 cm to 150 cm to watch the 2D digital twin, motor animation, laser rangefinder, and chart react in real-time!
6. **Auto Walk Cycle Simulation:**
   - Toggles an automated loop of a worker walking toward the machine, pausing at the threshold, tripping the interlock, and walking away.
7. **Simulate Sensor Disconnect:**
   - Simulates cable severance or echo timeout on HC-SR04, triggering an immediate fail-safe stop.

---

## 🔌 Hardware Pinout & Wiring (ESP32 DevKit V1)

The complete firmware code is provided in `firmware/DynamicZoneTwin_ESP32.ino`.

| Component | Pin on ESP32 | Direction | Description |
| :--- | :--- | :--- | :--- |
| **HC-SR04 Trig** | `GPIO 5` | OUTPUT | Transmits 10µs ultrasonic ping pulse |
| **HC-SR04 Echo** | `GPIO 18` | INPUT | Receives reflected echo timing pulse |
| **Relay Module** | `GPIO 26` | OUTPUT | Normally Open contact controls DC Motor power |
| **Active Buzzer** | `GPIO 19` | OUTPUT | 85 dB acoustic alarm |
| **Green LED** | `GPIO 21` | OUTPUT | Normal Zone indicator |
| **Yellow LED** | `GPIO 22` | OUTPUT | Warning Zone indicator |
| **Red LED** | `GPIO 23` | OUTPUT | Restricted Zone / Interlock indicator |
| **Manual Reset Button** | `GPIO 4` | INPUT_PULLUP | Momentary push button for manual restart |
| **Machine Toggle Switch** | `GPIO 15` | INPUT_PULLUP | SPST Master Machine Enable Switch |

---

## 🌐 API Architecture for ESP32 & Web Integration

### REST Endpoints
- `GET /api/status` – Complete system health, machine state, thresholds, and sensor values.
- `GET /api/sensor/distance` – Latest ultrasonic distance, echo transit duration, and jitter metrics.
- `GET /api/alerts` – Comprehensive safety audit log with severity filtering (`INFO`, `WARNING`, `CRITICAL`).
- `GET /api/analytics` – Aggregated hourly zone events, machine runtime, and compliance scores.
- `POST /api/machine/reset` – Executes authorized manual interlock reset (inhibited if hazard is still present).
- `POST /api/machine/toggle` – Toggles physical/simulated machine power switch.
- `POST /api/settings` – Updates Warning and Restricted distance thresholds with strict validation.
- `POST /api/telemetry` – Hardware ingest endpoint for physical ESP32 sending `{ distance, switchState, ip }`.
- `GET /api/export/csv` – Direct download of safety incident audit trail in CSV format.

### WebSocket Communication
- Endpoint: `ws://localhost:5000`
- Provides 10–20 Hz bidirectional real-time telemetry streaming for instant UI response without polling.

---

## 📂 Project Directory Structure

```
d:\miniproject\
├── client\                     # React Frontend (Vite)
│   ├── src\
│   │   ├── components\         # Sidebar, TopNavbar, DemoToolbar, ResetConfirmModal
│   │   ├── context\            # SafetyContext (State, WebSockets, Audio Buzzer)
│   │   ├── pages\              # 8 Pages: Dashboard, LiveMonitoring, Control, etc.
│   │   ├── App.jsx             # Main router and layout
│   │   ├── index.css           # Industrial color system and animation styles
│   │   └── main.jsx            # Entry point
│   ├── package.json
│   └── vite.config.js
├── server\                     # Express.js & WebSocket Backend
│   ├── server.js               # REST API, WebSocket server, Safety Decision Engine
│   └── package.json
├── firmware\                   # Ready-to-flash Arduino C++ Code
│   └── DynamicZoneTwin_ESP32.ino
├── run_all.bat                 # One-click Windows launch script
├── start_server.bat            # Backend launch script
├── start_client.bat            # Frontend launch script
└── README.md                   # Engineering documentation
```
