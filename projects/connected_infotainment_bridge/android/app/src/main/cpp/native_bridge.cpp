#include <jni.h>

#include <cstdint>
#include <string>

#include "session_engine.hpp"

namespace {

using infotainment::ProjectionKind;
using infotainment::SessionEngine;
using infotainment::Transport;

SessionEngine* engineFromHandle(jlong handle) {
  return reinterpret_cast<SessionEngine*>(static_cast<intptr_t>(handle));
}

jstring summarize(JNIEnv* env, const infotainment::SessionSnapshot& snapshot) {
  const std::string value =
      infotainment::toString(snapshot.state) + "|" +
      infotainment::toString(snapshot.projection) + "|" +
      infotainment::toString(snapshot.transport) + "|" +
      (snapshot.audioFocused ? "audio-focused" : "audio-idle") + "|" +
      snapshot.diagnostic + "|" +
      std::to_string(snapshot.latencyMs) + "|" +
      std::to_string(snapshot.signalPercent) + "|" +
      std::to_string(snapshot.sessionCount) + "|" +
      std::to_string(snapshot.faultCount);
  return env->NewStringUTF(value.c_str());
}

ProjectionKind projectionFromOrdinal(int ordinal) {
  return ordinal == 1 ? ProjectionKind::CarPlay : ProjectionKind::AndroidAuto;
}

Transport transportFromOrdinal(int ordinal) {
  switch (ordinal) {
    case 1:
      return Transport::Bluetooth;
    case 2:
      return Transport::WiFi;
    default:
      return Transport::Usb;
  }
}

}  // namespace

extern "C" JNIEXPORT jlong JNICALL
Java_com_arie_infotainmentbridge_NativeSessionEngine_nativeCreate(JNIEnv*, jobject) {
  return static_cast<jlong>(reinterpret_cast<intptr_t>(new SessionEngine()));
}

extern "C" JNIEXPORT void JNICALL
Java_com_arie_infotainmentbridge_NativeSessionEngine_nativeDestroy(
    JNIEnv*, jobject, jlong handle) {
  delete engineFromHandle(handle);
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_arie_infotainmentbridge_NativeSessionEngine_nativeConnect(
    JNIEnv* env,
    jobject,
    jlong handle,
    jint projectionOrdinal,
    jint transportOrdinal) {
  auto* engine = engineFromHandle(handle);
  if (engine == nullptr) {
    return env->NewStringUTF("Faulted|||audio-idle|Native engine is unavailable|999|0|0|1");
  }

  return summarize(
      env,
      engine->connect(
          projectionFromOrdinal(projectionOrdinal),
          transportFromOrdinal(transportOrdinal)));
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_arie_infotainmentbridge_NativeSessionEngine_nativeAction(
    JNIEnv* env, jobject, jlong handle, jint actionOrdinal) {
  auto* engine = engineFromHandle(handle);
  if (engine == nullptr) {
    return env->NewStringUTF("Faulted|||audio-idle|Native engine is unavailable|999|0|0|1");
  }

  switch (actionOrdinal) {
    case 0:
      return summarize(env, engine->interrupt());
    case 1:
      return summarize(env, engine->restore());
    case 2:
      return summarize(env, engine->disconnect());
    case 3:
      return summarize(
          env,
          engine->fail("Protocol fault simulated: phone acknowledgement timed out"));
    default:
      return summarize(env, engine->snapshot());
  }
}
