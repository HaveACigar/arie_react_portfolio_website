# Connected Infotainment Bridge

An Android/Kotlin prototype that explores the software boundaries behind a
phone-projection infotainment feature. It models a complete session lifecycle,
transport selection, audio focus ownership, fault diagnostics, and recovery
without depending on proprietary vehicle or projection SDKs.

## Why this project exists

The prototype separates product-facing Kotlin orchestration from deterministic
C++ state management. A JNI boundary provides a realistic native integration
surface while keeping the core testable on a normal development machine.

This is a protocol-neutral reference implementation, not a replacement for the
CarPlay or Android Auto SDKs. Those integrations are represented through
normalized `ProjectionKind` and `Transport` inputs so the architecture can be
extended with certified production adapters.

## Architecture

```text
Kotlin activity/controller
        |
        v
ProjectionRepository
        |
        v JNI
NativeSessionEngine
        |
        v
C++ SessionEngine
  - projection state machine
  - USB / Bluetooth / Wi-Fi policy
  - audio-focus ownership
  - diagnostic event log
```

## Demonstrated capabilities

- Android application structure and Kotlin UI state management
- JNI boundary design and native object lifetime ownership
- Modern C++17 session state machine
- Android Auto and CarPlay integration concepts behind a common contract
- USB, Bluetooth, and Wi-Fi transport policy
- Audio-focus interruption and recovery
- Customer-visible feature flow from prototype through fault diagnosis
- Deterministic native tests and trace-style event logging
- Agile-friendly separation of UI, coordinator, native adapter, and engine
- Git-ready modules with clear review boundaries

## Repository layout

```text
android/       Kotlin Android app plus JNI bridge
native/        portable C++17 engine and unit tests
CMakeLists.txt desktop native test build
```

## Native verification

```bash
cmake -S . -B build
cmake --build build
ctest --test-dir build --output-on-failure
```

## Android build

Open `android/` in Android Studio and sync Gradle, or build from the command line:

```bash
cd android
./gradlew assembleDebug
```

The output is `android/app/build/outputs/apk/debug/app-debug.apk`.
The app targets Android 35 and builds the JNI bridge with the Android NDK.

## Recruiter test flow

1. Connect Android Auto over Wi-Fi, CarPlay over USB, or Android Auto over
   Bluetooth.
2. Interrupt the active session to model a navigation prompt taking media focus.
3. Restore projection media and confirm the session returns to `Projecting`.
4. Start, pause, and route-switch the mock infotainment experience.
5. Accept an incoming-call simulation and verify safe audio-focus handoff.
6. Simulate a protocol acknowledgement timeout and inspect the red fault state,
   latency, signal, session, and fault counters.
7. Disconnect safely and review the on-device session trace.

The downloadable debug APK is intended for portfolio evaluation. Install it on
Android 8.0 or newer after allowing apps from the browser or file manager used
for the download.

## CarPlay boundary

The app contains an Apple-style CarPlay presentation and workflow mock over USB
and wireless transport. It does not claim a real CarPlay session. Production
CarPlay integration requires Apple MFi/OEM entitlement, certified vehicle
hardware, Apple-provided interfaces, and conformance testing. The mock is useful
for demonstrating UX, state orchestration, audio focus, diagnostics, and the
adapter boundary without implying access to proprietary protocols.

## Engineering notes

- Invalid transport/projection combinations transition to `Faulted`, releasing
  audio focus instead of leaving the system in an ambiguous state.
- Native pointers are owned by the Kotlin wrapper and released in `close()`.
- The event log is intentionally small and deterministic so a reviewer can
  correlate state transitions during debugging.
- The next production increment would replace the simulated transport selector
  with certified OEM adapters, Android instrumentation tests, and vehicle-bench
  verification.
