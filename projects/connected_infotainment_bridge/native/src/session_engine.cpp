#include "session_engine.hpp"

#include <utility>

namespace infotainment {
namespace {

bool supportsWireless(ProjectionKind projection, Transport transport) {
  if (transport == Transport::Usb) {
    return true;
  }

  return projection == ProjectionKind::AndroidAuto || transport == Transport::WiFi;
}

}  // namespace

SessionSnapshot SessionEngine::connect(
    ProjectionKind projection,
    Transport transport) {
  if (!supportsWireless(projection, transport)) {
    return fail("Projection mode is not compatible with the selected transport");
  }

  state_ = {
      SessionState::Projecting,
      projection,
      transport,
      true,
      toString(projection) + " active over " + toString(transport),
  };
  record("connected " + toString(projection) + " over " + toString(transport));
  return state_;
}

SessionSnapshot SessionEngine::interrupt() {
  if (state_.state != SessionState::Projecting) {
    state_.diagnostic = "No active session to interrupt";
    return state_;
  }

  state_.state = SessionState::Interrupted;
  state_.audioFocused = false;
  state_.diagnostic = "Navigation prompt temporarily owns media focus";
  record("session interrupted");
  return state_;
}

SessionSnapshot SessionEngine::restore() {
  if (state_.state != SessionState::Interrupted) {
    state_.diagnostic = "Only an interrupted session can be restored";
    return state_;
  }

  state_.state = SessionState::Projecting;
  state_.audioFocused = true;
  state_.diagnostic = "Projection resumed after navigation interruption";
  record("session restored");
  return state_;
}

SessionSnapshot SessionEngine::disconnect() {
  const auto previousProjection = toString(state_.projection);
  state_.state = SessionState::Idle;
  state_.audioFocused = false;
  state_.diagnostic = "Phone projection disconnected safely";
  record("disconnected " + previousProjection);
  return state_;
}

SessionSnapshot SessionEngine::fail(const std::string& diagnostic) {
  state_.state = SessionState::Faulted;
  state_.audioFocused = false;
  state_.diagnostic = diagnostic;
  record("fault: " + diagnostic);
  return state_;
}

SessionSnapshot SessionEngine::snapshot() const {
  return state_;
}

std::vector<std::string> SessionEngine::eventLog() const {
  return event_log_;
}

void SessionEngine::record(const std::string& event) {
  event_log_.push_back(event);
}

std::string toString(SessionState state) {
  switch (state) {
    case SessionState::Idle:
      return "Idle";
    case SessionState::Projecting:
      return "Projecting";
    case SessionState::Interrupted:
      return "Interrupted";
    case SessionState::Faulted:
      return "Faulted";
  }
  return "Unknown";
}

std::string toString(ProjectionKind projection) {
  return projection == ProjectionKind::AndroidAuto ? "Android Auto" : "CarPlay";
}

std::string toString(Transport transport) {
  switch (transport) {
    case Transport::Usb:
      return "USB";
    case Transport::Bluetooth:
      return "Bluetooth";
    case Transport::WiFi:
      return "Wi-Fi";
  }
  return "Unknown";
}

}  // namespace infotainment
