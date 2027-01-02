package com.arie.infotainmentbridge

class ProjectionRepository : AutoCloseable {
    private val engine = NativeSessionEngine()

    fun connect(projection: ProjectionKind, transport: Transport): SessionSnapshot =
        engine.connect(projection, transport)

    fun interruptForNavigation(): SessionSnapshot = engine.interrupt()

    fun restoreMedia(): SessionSnapshot = engine.restore()

    fun disconnect(): SessionSnapshot = engine.disconnect()

    fun simulateProtocolFault(): SessionSnapshot = engine.simulateFault()

    override fun close() = engine.close()
}
