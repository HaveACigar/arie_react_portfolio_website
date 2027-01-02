package com.arie.infotainmentbridge

class NativeSessionEngine : AutoCloseable {
    private var handle = nativeCreate()

    fun connect(
        projection: ProjectionKind,
        transport: Transport,
    ): SessionSnapshot = parseSnapshot(
        nativeConnect(handle, projection.ordinal, transport.ordinal),
    )

    fun interrupt(): SessionSnapshot = parseSnapshot(nativeAction(handle, 0))

    fun restore(): SessionSnapshot = parseSnapshot(nativeAction(handle, 1))

    fun disconnect(): SessionSnapshot = parseSnapshot(nativeAction(handle, 2))

    fun simulateFault(): SessionSnapshot = parseSnapshot(nativeAction(handle, 3))

    override fun close() {
        if (handle != 0L) {
            nativeDestroy(handle)
            handle = 0
        }
    }

    private fun parseSnapshot(value: String): SessionSnapshot {
        val parts = value.split("|", limit = 5)
        return SessionSnapshot(
            state = parts.getOrElse(0) { "Unknown" },
            projection = parts.getOrElse(1) { "Unknown" },
            transport = parts.getOrElse(2) { "Unknown" },
            audio = parts.getOrElse(3) { "unknown" },
            diagnostic = parts.getOrElse(4) { "No diagnostic supplied" },
        )
    }

    private external fun nativeCreate(): Long
    private external fun nativeDestroy(handle: Long)
    private external fun nativeConnect(
        handle: Long,
        projectionOrdinal: Int,
        transportOrdinal: Int,
    ): String
    private external fun nativeAction(handle: Long, actionOrdinal: Int): String

    companion object {
        init {
            System.loadLibrary("infotainmentbridge")
        }
    }
}

enum class ProjectionKind {
    AndroidAuto,
    CarPlay,
}

enum class Transport {
    Usb,
    Bluetooth,
    WiFi,
}

data class SessionSnapshot(
    val state: String,
    val projection: String,
    val transport: String,
    val audio: String,
    val diagnostic: String,
) {
    fun display(): String =
        "$state\n$projection · $transport · $audio\n$diagnostic"
}
