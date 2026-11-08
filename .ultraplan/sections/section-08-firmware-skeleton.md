# Section 08: Firmware skeleton and protocol conformance

## Overview
A PlatformIO project for the ESP32-C3 that builds and frames data exactly as the protocol document, checked against the simulator server. No hardware needed, no secrets in source.

## Risk: [red] - cannot be tested on real hardware yet

## Dependencies
- Depends on: 02 · Blocks: 12 · Week 3

## TDD Test Stubs
- Test: framing unit tests on the host match the protocol examples byte for byte
- Test: the offline ring buffer never overwrites unsynced data
- Test: credentials come from provisioning, none in source (grep test)
- Test: hello and capture frames are accepted by the API relay in an e2e

## Tasks

<task type="auto" id="08-01">
  <name>Host-testable framing</name>
  <files>firmware/esp32c3-dsfav/lib, firmware/esp32c3-dsfav/test</files>
  <action>Pure C++ framing and ring buffer with native unit tests.</action>
  <verify>pio test -e native</verify>
  <done>native tests green</done>
</task>

<task type="auto" id="08-02">
  <name>Board build</name>
  <files>firmware/esp32c3-dsfav/src, firmware/esp32c3-dsfav/platformio.ini</files>
  <action>Acquisition stubs for ADXL355, LIS2DW12, FSR and the Wi-Fi WebSocket client; compile only.</action>
  <verify>pio run</verify>
  <done>firmware builds</done>
</task>

<task type="auto" id="08-03">
  <name>Hardware bring-up checklist</name>
  <files>docs/hardware/bringup.md</files>
  <action>H0 to H3 checklist, BOM, flash-size question, pressure calibration procedure.</action>
  <verify>ls docs/hardware</verify>
  <done>file present</done>
</task>
