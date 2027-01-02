#include "session_engine.hpp"

#include <cassert>
#include <string>

using infotainment::ProjectionKind;
using infotainment::SessionEngine;
using infotainment::SessionState;
using infotainment::Transport;

int main() {
  SessionEngine engine;
  const auto initial = engine.snapshot();
  assert(initial.state == SessionState::Idle);
  assert(!initial.audioFocused);

  const auto android = engine.connect(
      ProjectionKind::AndroidAuto, Transport::WiFi);
  assert(android.state == SessionState::Projecting);
  assert(android.audioFocused);
  assert(android.diagnostic.find("Wi-Fi") != std::string::npos);
  assert(android.latencyMs == 41);
  assert(android.signalPercent == 91);
  assert(android.sessionCount == 1);

  const auto interrupted = engine.interrupt();
  assert(interrupted.state == SessionState::Interrupted);
  assert(!interrupted.audioFocused);

  const auto restored = engine.restore();
  assert(restored.state == SessionState::Projecting);
  assert(restored.audioFocused);

  const auto incompatible = engine.connect(
      ProjectionKind::CarPlay, Transport::Bluetooth);
  assert(incompatible.state == SessionState::Faulted);
  assert(incompatible.faultCount == 1);

  const auto disconnected = engine.disconnect();
  assert(disconnected.state == SessionState::Idle);
  assert(!disconnected.audioFocused);
  assert(engine.eventLog().size() == 6);

  return 0;
}
