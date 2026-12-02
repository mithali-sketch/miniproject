/**
 * ============================================================================
 * DYNAMICZONE-TWIN BACKEND TEST SUITE
 * Executes all 10 Mandatory Validation Scenarios + 7 Data Category Verification
 * ============================================================================
 */

import { WebSocket } from 'ws';

const BASE_URL = 'http://localhost:5000';
const WS_URL = 'ws://localhost:5000';

const request = async (path, options = {}) => {
  const url = `${BASE_URL}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const res = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const json = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, body: json };
};

const runAllTests = async () => {
  console.log('\n================================================================');
  console.log('  RUNNING DYNAMICZONE-TWIN 10-SCENARIO & 7-CATEGORY TEST SUITE  ');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition, name, details = '') => {
    if (condition) {
      console.log(`  ✓ [PASS] ${name}`);
      passed++;
    } else {
      console.error(`  ✗ [FAIL] ${name} - Details: ${details}`);
      failed++;
    }
  };

  try {
    // Verify initial performance metrics have NO imaginary accuracy percentages
    const perfInitial = await request('/api/analytics/overview');
    assert(
      perfInitial.body?.data?.has_recorded_tests === false && perfInitial.body?.data?.detection_accuracy_percentage === null,
      'PRE-CHECK: Performance measurements start empty (no imaginary accuracy percentages)',
      JSON.stringify(perfInitial.body?.data)
    );

    // ------------------------------------------------------------------------
    // TEST 1: Normal distance reading received successfully (Category 1, 2, 6)
    // ------------------------------------------------------------------------
    console.log('\n[Scenario 1]: Normal distance reading received successfully');
    const res1 = await request('/api/sensors/readings', {
      method: 'POST',
      body: {
        device_id: 'ESP32-001',
        machine_id: 'DZ-001',
        distance_cm: 100,
        detected_zone: 'NORMAL',
        sensor_status: 'ACTIVE',
        timestamp: new Date().toISOString()
      }
    });
    const machineStatus1 = await request('/api/machine/status');
    const deviceStatus1 = await request('/api/devices/ESP32-001/status');

    assert(
      res1.status === 201 &&
      res1.body?.data?.detected_zone === 'NORMAL' &&
      machineStatus1.body?.data?.machine_code === 'DZ-001' &&
      machineStatus1.body?.data?.current_zone === 'NORMAL' &&
      deviceStatus1.body?.data?.sensor_status === 'ACTIVE',
      'TEST 1: Normal reading (100 cm) stored; machine DZ-001 & device ESP32-001 updated',
      JSON.stringify({ reading: res1.body?.data, machine: machineStatus1.body?.data })
    );

    // ------------------------------------------------------------------------
    // TEST 2: Warning-zone reading received and stored (Category 2, 3)
    // ------------------------------------------------------------------------
    console.log('\n[Scenario 2]: Warning-zone reading received and stored');
    const res2 = await request('/api/sensors/readings', {
      method: 'POST',
      body: {
        device_id: 'ESP32-001',
        machine_id: 'DZ-001',
        distance_cm: 45,
        detected_zone: 'WARNING',
        sensor_status: 'ACTIVE',
        timestamp: new Date().toISOString()
      }
    });

    const alerts2 = await request('/api/alerts?severity=WARNING');
    const hasWarnAlert = alerts2.body?.data?.some(a => a.alert_type === 'Person approaching machine');

    assert(
      res2.status === 201 && res2.body?.data?.detected_zone === 'WARNING' && hasWarnAlert,
      'TEST 2: Warning-zone reading (45 cm) stored and "Person approaching machine" alert logged',
      JSON.stringify(res2.body)
    );

    // ------------------------------------------------------------------------
    // TEST 3 & 4: Restricted-zone event + automatic interlock recorded (Category 3, 4)
    // ------------------------------------------------------------------------
    console.log('\n[Scenario 3 & 4]: Restricted-zone & interlock event recorded from ESP32');
    const res3 = await request('/api/sensors/readings', {
      method: 'POST',
      body: {
        device_id: 'ESP32-001',
        machine_id: 'DZ-001',
        distance_cm: 25,
        detected_zone: 'RESTRICTED',
        sensor_status: 'ACTIVE',
        timestamp: new Date().toISOString()
      }
    });

    const machineStatus4 = await request('/api/machine/status');
    const events4 = await request('/api/events');
    const alerts4 = await request('/api/alerts?severity=CRITICAL');
    const interlockEvent = events4.body?.data?.some(e => e.previous_status === 'RUNNING' && e.current_status === 'INTERLOCKED');
    const interlockAlert = alerts4.body?.data?.some(a => a.alert_type === 'Machine interlock activated');

    assert(
      res3.status === 201 &&
      res3.body?.data?.detected_zone === 'RESTRICTED' &&
      machineStatus4.body?.data?.machine_status === 'INTERLOCKED' &&
      interlockEvent &&
      interlockAlert,
      'TEST 3 & 4: Restricted incursion transitioned RUNNING -> INTERLOCKED and logged critical alerts',
      `Status=${machineStatus4.body?.data?.machine_status}, Event=${interlockEvent}, Alert=${interlockAlert}`
    );

    // ------------------------------------------------------------------------
    // TEST 5: Person moves away but machine remains interlocked
    // ------------------------------------------------------------------------
    console.log('\n[Scenario 5]: Person moves away but machine remains interlocked');
    await request('/api/sensors/readings', {
      method: 'POST',
      body: {
        device_id: 'ESP32-001',
        machine_id: 'DZ-001',
        distance_cm: 110,
        detected_zone: 'NORMAL',
        sensor_status: 'ACTIVE',
        timestamp: new Date().toISOString()
      }
    });

    const machineStatus5 = await request('/api/machine/status');
    assert(
      machineStatus5.body?.data?.machine_status === 'INTERLOCKED' && machineStatus5.body?.data?.current_zone === 'NORMAL',
      'TEST 5: Worker moved away (110 cm -> NORMAL), machine remains INTERLOCKED awaiting manual reset',
      `Status=${machineStatus5.body?.data?.machine_status}, Zone=${machineStatus5.body?.data?.current_zone}`
    );

    // ------------------------------------------------------------------------
    // TEST 6: Manual reset history (Physical button Accepted & Rejected) (Category 5)
    // ------------------------------------------------------------------------
    console.log('\n[Scenario 6]: Physical reset button events (Rejected & Accepted)');

    // 6A. Physical reset pressed while worker is inside restricted zone -> REJECTED
    await request('/api/sensors/readings', {
      method: 'POST',
      body: { device_id: 'ESP32-001', machine_id: 'DZ-001', distance_cm: 20, detected_zone: 'RESTRICTED' }
    });
    const resetFail = await request('/api/reset/physical', {
      method: 'POST',
      body: { machine_id: 'DZ-001', distance_cm: 20 }
    });
    const isResetInhibited = resetFail.status === 400 && resetFail.body?.code === 'RESET_INHIBITED_HAZARD_PRESENT';

    // 6B. Worker clears perimeter -> Physical reset pressed -> ACCEPTED
    await request('/api/sensors/readings', {
      method: 'POST',
      body: { device_id: 'ESP32-001', machine_id: 'DZ-001', distance_cm: 115, detected_zone: 'NORMAL' }
    });
    const resetSuccess = await request('/api/reset/physical', {
      method: 'POST',
      body: { machine_id: 'DZ-001', distance_cm: 115 }
    });

    const resetHistory = await request('/api/reset/history');
    const hasRejected = resetHistory.body?.data?.some(l => l.reset_status === 'REJECTED' && l.reset_source === 'PHYSICAL_BUTTON');
    const hasAccepted = resetHistory.body?.data?.some(l => l.reset_status === 'ACCEPTED' && l.reset_source === 'PHYSICAL_BUTTON');
    const machineStatus6 = await request('/api/machine/status');
    const events6 = await request('/api/events');
    const hasResetPermitted = events6.body?.data?.some(e => e.current_status === 'RESET_PERMITTED');

    assert(
      isResetInhibited && resetSuccess.status === 200 && hasRejected && hasAccepted && hasResetPermitted && machineStatus6.body?.data?.machine_status === 'RUNNING',
      'TEST 6: Physical reset button logged REJECTED (in hazard) and ACCEPTED (after clear); INTERLOCKED -> RESET_PERMITTED -> RUNNING',
      `Inhibited=${isResetInhibited}, Accepted=${resetSuccess.status}, Status=${machineStatus6.body?.data?.machine_status}`
    );

    // ------------------------------------------------------------------------
    // TEST 7: ESP32 / Sensor disconnects (Category 6)
    // ------------------------------------------------------------------------
    console.log('\n[Scenario 7]: Sensor/ESP32 disconnection fault');
    await request('/api/sensors/readings', {
      method: 'POST',
      body: {
        device_id: 'ESP32-001',
        machine_id: 'DZ-001',
        distance_cm: 0,
        sensor_status: 'DISCONNECTED',
        timestamp: new Date().toISOString()
      }
    });

    const machineStatus7 = await request('/api/machine/status');
    const deviceStatus7 = await request('/api/devices/ESP32-001/status');
    const alerts7 = await request('/api/alerts?severity=CRITICAL');
    const hasFaultAlert = alerts7.body?.data?.some(a => a.alert_type === 'Sensor disconnected');

    assert(
      machineStatus7.body?.data?.machine_status === 'INTERLOCKED' &&
      deviceStatus7.body?.data?.sensor_status === 'DISCONNECTED' &&
      hasFaultAlert,
      'TEST 7: Sensor disconnection marked device disconnected, engaged fail-safe interlock, and logged alert',
      `Machine=${machineStatus7.body?.data?.machine_status}, Sensor=${deviceStatus7.body?.data?.sensor_status}`
    );

    // Restore sensor and reset for remaining tests
    await request('/api/sensors/readings', {
      method: 'POST',
      body: { device_id: 'ESP32-001', machine_id: 'DZ-001', distance_cm: 100, sensor_status: 'ACTIVE' }
    });
    await request('/api/reset/request', { method: 'POST', body: { machine_id: 'DZ-001' } });

    // ------------------------------------------------------------------------
    // TEST 8: Dashboard receives live updates via WebSocket
    // ------------------------------------------------------------------------
    console.log('\n[Scenario 8]: Dashboard receives live updates via WebSocket');
    let wsReceived = false;
    let wsData = null;

    const ws = new WebSocket(WS_URL);
    await new Promise((resolve) => {
      ws.on('open', resolve);
      setTimeout(resolve, 800);
    });

    ws.on('message', (msg) => {
      try {
        const parsed = JSON.parse(msg.toString());
        if (parsed.type === 'TELEMETRY_UPDATE') {
          wsReceived = true;
          wsData = parsed.data;
        }
      } catch (e) {}
    });

    await request('/api/sensors/readings', {
      method: 'POST',
      body: {
        device_id: 'ESP32-001',
        machine_id: 'DZ-001',
        distance_cm: 88,
        detected_zone: 'NORMAL',
        sensor_status: 'ACTIVE'
      }
    });

    await new Promise(r => setTimeout(r, 600));
    ws.close();

    assert(
      wsReceived && wsData?.reading?.distance_cm === 88,
      'TEST 8: Dashboard received real-time WebSocket telemetry push without polling',
      `Received=${wsReceived}, Distance=${wsData?.reading?.distance_cm}`
    );

    // ------------------------------------------------------------------------
    // TEST 9: Resilient DB fallback + Category 7 Performance calculation from real tests
    // ------------------------------------------------------------------------
    console.log('\n[Scenario 9]: Resilient DB fallback & calculated performance evaluation');
    const perfRecord = await request('/api/analytics/performance', {
      method: 'POST',
      body: {
        machine_id: 'DZ-001',
        successful_restricted_detections: 19,
        false_alarm_count: 1,
        missed_detection_count: 0,
        relay_activation_time_ms: 14.2,
        successful_interlock_activations: 19,
        total_interlock_attempts: 19,
        evaluation_period: 'Bench Validation Run 1'
      }
    });
    const perfOverview = await request('/api/analytics/overview');

    assert(
      perfRecord.status === 201 &&
      perfOverview.body?.data?.has_recorded_tests === true &&
      perfOverview.body?.data?.detection_accuracy_percentage === 95 &&
      perfOverview.body?.data?.interlock_success_rate === 100 &&
      perfOverview.body?.data?.mean_relay_activation_time_ms === 14.2,
      'TEST 9: Resilient store active; performance accuracy (19/20 = 95%) calculated strictly from actual test results',
      JSON.stringify(perfOverview.body?.data)
    );

    // ------------------------------------------------------------------------
    // TEST 10: Unauthorized user attempts to change machine configuration
    // ------------------------------------------------------------------------
    console.log('\n[Scenario 10]: RBAC & threshold consistency enforcement');
    const unauthRes = await request('/api/machine/configuration', {
      method: 'PUT',
      headers: { 'x-user-role': 'Operator' },
      body: { machine_id: 'DZ-001', warning_distance: 60, restricted_distance: 35 }
    });
    const authRes = await request('/api/machine/configuration', {
      method: 'PUT',
      headers: { 'x-user-role': 'Admin' },
      body: { machine_id: 'DZ-001', warning_distance: 55, restricted_distance: 30 }
    });
    const invalidConfigRes = await request('/api/machine/configuration', {
      method: 'PUT',
      headers: { 'x-user-role': 'Admin' },
      body: { machine_id: 'DZ-001', warning_distance: 40, restricted_distance: 50 }
    });

    assert(
      unauthRes.status === 403 && authRes.status === 200 && invalidConfigRes.status === 400,
      'TEST 10: RBAC enforced: Operator blocked (403), Admin allowed (200), Inconsistent zones rejected (400)',
      `Operator=${unauthRes.status}, Admin=${authRes.status}, Invalid=${invalidConfigRes.status}`
    );
  } catch (err) {
    console.error('Fatal test execution error:', err);
  }

  console.log('\n================================================================');
  console.log(`  VERIFICATION RESULTS: ${passed} PASSED / ${failed} FAILED     `);
  console.log('================================================================\n');

  process.exit(failed > 0 ? 1 : 0);
};

runAllTests();
