#pragma once

#include <string>
#include <vector>

namespace infotainment {

enum class ProjectionKind {
  AndroidAuto,
  CarPlay,
};

enum class Transport {
  Usb,
  Bluetooth,
  WiFi,
};

enum class SessionState {
  Idle,
  Projecting,
  Interrupted,
  Faulted,
};

struct SessionSnapshot {
  SessionState state;
  ProjectionKind projection;
  Transport transport;
  bool audioFocused;
  std::string diagnostic;
  int latencyMs;
  int signalPercent;
  int sessionCount;
  int faultCount;
};

class SessionEngine {
 public:
  SessionSnapshot connect(ProjectionKind projection, Transport transport);
  SessionSnapshot interrupt();
  SessionSnapshot restore();
  SessionSnapshot disconnect();
  SessionSnapshot fail(const std::string& diagnostic);
  SessionSnapshot snapshot() const;
  std::vector<std::string> eventLog() const;

 private:
  SessionSnapshot state_{
      SessionState::Idle,
      ProjectionKind::AndroidAuto,
      Transport::Usb,
      false,
      "No active projection session",
      0,
      0,
      0,
      0,
  };
  std::vector<std::string> event_log_ = {"engine initialized"};

  void record(const std::string& event);
};

std::string toString(SessionState state);
std::string toString(ProjectionKind projection);
std::string toString(Transport transport);

}  // namespace infotainment
