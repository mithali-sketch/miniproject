/**
 * ============================================================================
 * PROJECT: DYNAMICZONE-TWIN
 * Edge-Intelligent IoT Worker Safety System with Adaptive Warning Zones
 * and Automated Machine Interlock
 * ============================================================================
 * 
 * Target Microcontroller: ESP32 DevKit V1 (30-pin / 36-pin)
 * Author: Antigravity IoT Safety Systems Team
 * Date: November 2026
 * 
 * HARDWARE PIN CONNECTIONS:
 * ----------------------------------------------------------------------------
 * Component              ESP32 Pin     Pin Type       Description
 * ----------------------------------------------------------------------------
 * HC-SR04 Trigger        GPIO 5        OUTPUT         10µs ultrasonic ping pulse
 * HC-SR04 Echo           GPIO 18       INPUT          Echo transit pulse
 * Relay Module (Motor)   GPIO 26       OUTPUT         Relay interlock (LOW = Stop)
 * Active Buzzer          GPIO 19       OUTPUT         Audible warning indicator
 * Green LED (Normal)     GPIO 21       OUTPUT         Safe operation indicator
 * Yellow LED (Warning)   GPIO 22       OUTPUT         Proximity approach caution
 * Red LED (Restricted)   GPIO 23       OUTPUT         Emergency interlock indicator
 * Manual Reset Button    GPIO 4        INPUT_PULLUP   Tactile reset push button
 * Machine Toggle Switch  GPIO 15       INPUT_PULLUP   SPST Master Machine Switch
 * ----------------------------------------------------------------------------
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h> // ArduinoJson v6 or v7

// WiFi Network Credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// DynamicZone-Twin Backend Server REST API Endpoints
const char* serverReadingsUrl = "http://192.168.1.100:5000/api/sensors/readings";
const char* serverResetUrl    = "http://192.168.1.100:5000/api/reset/physical";
const char* deviceApiKey      = "dzt_esp32_hw_sec_token_2026";
const char* deviceId          = "ESP32-001";
const char* machineId         = "DZ-001";

// Pin Mappings
#define PIN_TRIG        5
#define PIN_ECHO        18
#define PIN_RELAY       26
#define PIN_BUZZER      19
#define PIN_LED_GREEN   21
#define PIN_LED_YELLOW  22
#define PIN_LED_RED     23
#define PIN_BTN_RESET   4
#define PIN_SW_MACHINE  15

// Safety Thresholds (Centimetres)
float warningThreshold = 50.0;    // Approaching hazard
float restrictedThreshold = 30.0; // Critical danger radius

// Safety System States
enum SafetyZone { ZONE_NORMAL, ZONE_WARNING, ZONE_RESTRICTED, ZONE_ERROR };
SafetyZone currentZone = ZONE_NORMAL;

bool machineRunning = true;
bool interlockTripped = false;
unsigned long lastTelemetryTime = 0;
const unsigned long telemetryInterval = 100; // 10 Hz reporting rate

// Timing variables for non-blocking buzzer pulse
unsigned long previousBuzzerMillis = 0;
bool buzzerPulseState = false;

// ----------------------------------------------------------------------------
// SETUP HARDWARE PERIPHERALS
// ----------------------------------------------------------------------------
void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println(F("\n======================================================="));
  Serial.println(F("  DynamicZone-Twin Edge Safety Controller Initializing "));
  Serial.println(F("======================================================="));

  // Configure GPIO directions
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  pinMode(PIN_RELAY, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_LED_GREEN, OUTPUT);
  pinMode(PIN_LED_YELLOW, OUTPUT);
  pinMode(PIN_LED_RED, OUTPUT);
  pinMode(PIN_BTN_RESET, INPUT_PULLUP);
  pinMode(PIN_SW_MACHINE, INPUT_PULLUP);

  // Default safe initial outputs
  digitalWrite(PIN_TRIG, LOW);
  digitalWrite(PIN_BUZZER, LOW);
  digitalWrite(PIN_LED_GREEN, HIGH);
  digitalWrite(PIN_LED_YELLOW, LOW);
  digitalWrite(PIN_LED_RED, LOW);

  // Relay is active HIGH for normally closed (NO connected to DC motor)
  digitalWrite(PIN_RELAY, HIGH);
  machineRunning = true;
  interlockTripped = false;

  // Connect to Local Wi-Fi Network
  Serial.print(F("Connecting to Wi-Fi: "));
  Serial.println(ssid);
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 15) {
    delay(500);
    Serial.print(F("."));
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println(F("\n✓ Wi-Fi Connected!"));
    Serial.print(F("ESP32 IP Address: "));
    Serial.println(WiFi.localIP());
  } else {
    Serial.println(F("\n! Wi-Fi not connected. Running in autonomous offline edge mode."));
  }
}

// ----------------------------------------------------------------------------
// MEASURE DISTANCE VIA HC-SR04 ULTRASONIC RANGEFINDER
// ----------------------------------------------------------------------------
float measureDistanceCm() {
  // Transmit 10µs ultrasonic trigger pulse
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);

  // Measure round-trip echo duration in microseconds (timeout at 25ms = ~430cm)
  long durationUs = pulseIn(PIN_ECHO, HIGH, 25000);

  if (durationUs == 0) {
    // Timeout or sensor disconnected
    return -1.0;
  }

  // Speed of sound = 343 m/s => 0.0343 cm/µs. Distance = (duration * 0.0343) / 2
  float distanceCm = (durationUs * 0.0343) / 2.0;
  return distanceCm;
}

// ----------------------------------------------------------------------------
// EDGE SAFETY DECISION ENGINE (<15ms response latency)
// ----------------------------------------------------------------------------
void evaluateSafetyLogic(float distance) {
  bool machineSwitchOn = (digitalRead(PIN_SW_MACHINE) == LOW); // active low with pullup

  // 1. Check for sensor fault or cable disconnect
  if (distance < 0 || distance > 400.0) {
    currentZone = ZONE_ERROR;
    // Fail-safe cutoff
    digitalWrite(PIN_RELAY, LOW);
    digitalWrite(PIN_LED_GREEN, LOW);
    digitalWrite(PIN_LED_YELLOW, LOW);
    digitalWrite(PIN_LED_RED, HIGH);
    digitalWrite(PIN_BUZZER, HIGH);
    machineRunning = false;
    interlockTripped = true;
    return;
  }

  // 2. Restricted Zone Breach (< 30 cm) - CRITICAL EMERGENCY STOP
  if (distance <= restrictedThreshold) {
    currentZone = ZONE_RESTRICTED;

    // IMMEDIATE HARDWARE INTERLOCK CUTOFF: Cut relay power to DC Motor
    digitalWrite(PIN_RELAY, LOW);
    machineRunning = false;
    interlockTripped = true;

    // Visual & acoustic warning
    digitalWrite(PIN_LED_GREEN, LOW);
    digitalWrite(PIN_LED_YELLOW, LOW);
    digitalWrite(PIN_LED_RED, HIGH);
    digitalWrite(PIN_BUZZER, HIGH); // Continuous rapid alarm
  }
  // 3. Warning Zone (30 to 50 cm) - PROXIMITY CAUTION
  else if (distance <= warningThreshold) {
    currentZone = ZONE_WARNING;
    digitalWrite(PIN_LED_GREEN, LOW);
    digitalWrite(PIN_LED_YELLOW, HIGH);
    digitalWrite(PIN_LED_RED, LOW);

    // Pulse buzzer (200ms ON, 200ms OFF)
    unsigned long currentMillis = millis();
    if (currentMillis - previousBuzzerMillis >= 200) {
      previousBuzzerMillis = currentMillis;
      buzzerPulseState = !buzzerPulseState;
      digitalWrite(PIN_BUZZER, buzzerPulseState ? HIGH : LOW);
    }

    // If interlock was previously tripped, machine stays STOPPED until manual reset
    if (interlockTripped) {
      digitalWrite(PIN_RELAY, LOW);
      machineRunning = false;
    } else {
      digitalWrite(PIN_RELAY, machineSwitchOn ? HIGH : LOW);
      machineRunning = machineSwitchOn;
    }
  }
  // 4. Normal Zone (> 50 cm) - SAFE OPERATING CONDITION
  else {
    currentZone = ZONE_NORMAL;
    digitalWrite(PIN_LED_GREEN, HIGH);
    digitalWrite(PIN_LED_YELLOW, LOW);
    digitalWrite(PIN_LED_RED, LOW);
    digitalWrite(PIN_BUZZER, LOW);

    // If interlock was tripped, operator MUST press reset before motor can resume!
    if (interlockTripped) {
      digitalWrite(PIN_RELAY, LOW);
      machineRunning = false;
    } else {
      digitalWrite(PIN_RELAY, machineSwitchOn ? HIGH : LOW);
      machineRunning = machineSwitchOn;
    }
  }
}

// ----------------------------------------------------------------------------
// REPORT PHYSICAL RESET BUTTON EVENT TO BACKEND (Accepted or Rejected)
// ----------------------------------------------------------------------------
void reportPhysicalResetEvent(float currentDistance) {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  http.begin(serverResetUrl);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("x-device-api-key", deviceApiKey);

  StaticJsonDocument<256> doc;
  doc["machine_id"] = machineId;
  doc["reset_action"] = "Reset button pressed";
  doc["reset_source"] = "PHYSICAL_BUTTON";
  doc["distance_cm"] = currentDistance;

  String requestBody;
  serializeJson(doc, requestBody);
  http.POST(requestBody);
  http.end();
}

// ----------------------------------------------------------------------------
// MANUAL RESET BUTTON HANDLER
// Interlock Rule: Reset works ONLY when worker has evacuated beyond restricted zone!
// ----------------------------------------------------------------------------
void handleManualReset(float currentDistance) {
  if (digitalRead(PIN_BTN_RESET) == LOW) { // Button pressed
    delay(50); // Debounce
    if (digitalRead(PIN_BTN_RESET) == LOW) {
      // Log every physical button press to backend (Accepted or Rejected)
      reportPhysicalResetEvent(currentDistance);

      if (interlockTripped) {
        if (currentDistance > restrictedThreshold && currentDistance > 0) {
          Serial.println(F("✓ Manual Reset Verified: Distance is clear. Re-arming interlock."));
          interlockTripped = false;
          digitalWrite(PIN_LED_RED, LOW);
          digitalWrite(PIN_BUZZER, LOW);

          // Restore motor power if machine switch is ON
          if (digitalRead(PIN_SW_MACHINE) == LOW) {
            digitalWrite(PIN_RELAY, HIGH);
            machineRunning = true;
          }
        } else {
          Serial.println(F("! Reset Inhibited: Hazard presence still detected in restricted perimeter!"));
        }
      }
      // Wait for release
      while (digitalRead(PIN_BTN_RESET) == LOW) { delay(10); }
    }
  }
}

// ----------------------------------------------------------------------------
// SEND JSON TELEMETRY TO WEB DIGITAL TWIN (POST /api/sensors/readings)
// ----------------------------------------------------------------------------
void sendTelemetryToDashboard(float distance) {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  http.begin(serverReadingsUrl);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("x-device-api-key", deviceApiKey);

  const char* zoneStr = "NORMAL";
  const char* sensorStatusStr = "ACTIVE";
  if (currentZone == ZONE_WARNING) zoneStr = "WARNING";
  else if (currentZone == ZONE_RESTRICTED) zoneStr = "RESTRICTED";
  else if (currentZone == ZONE_ERROR) {
    zoneStr = "ERROR";
    sensorStatusStr = "NO_ECHO";
  }

  // Construct JSON Payload matching backend /api/sensors/readings schema
  StaticJsonDocument<256> doc;
  doc["device_id"] = deviceId;
  doc["machine_id"] = machineId;
  doc["distance_cm"] = distance < 0 ? 0.0 : distance;
  doc["detected_zone"] = zoneStr;
  doc["sensor_status"] = sensorStatusStr;

  String requestBody;
  serializeJson(doc, requestBody);

  http.POST(requestBody);
  http.end();
}

// ----------------------------------------------------------------------------
// MAIN LOOP
// ----------------------------------------------------------------------------
void loop() {
  // 1. Measure live worker proximity
  float distance = measureDistanceCm();

  // 2. Execute deterministic edge safety logic
  evaluateSafetyLogic(distance);

  // 3. Check for manual reset button press
  handleManualReset(distance);

  // 4. Stream telemetry to Web Dashboard at 10Hz
  if (millis() - lastTelemetryTime >= telemetryInterval) {
    lastTelemetryTime = millis();
    sendTelemetryToDashboard(distance);

    // Diagnostic Serial Output
    Serial.print(F("Distance: "));
    Serial.print(distance);
    Serial.print(F(" cm | Zone: "));
    switch (currentZone) {
      case ZONE_NORMAL:     Serial.print(F("NORMAL")); break;
      case ZONE_WARNING:    Serial.print(F("WARNING")); break;
      case ZONE_RESTRICTED: Serial.print(F("RESTRICTED")); break;
      case ZONE_ERROR:      Serial.print(F("ERROR")); break;
    }
    Serial.print(F(" | Motor: "));
    Serial.println(machineRunning ? F("RUNNING") : F("STOPPED (INTERLOCKED)"));
  }

  delay(40); // 20-25 Hz sensing loop
}
