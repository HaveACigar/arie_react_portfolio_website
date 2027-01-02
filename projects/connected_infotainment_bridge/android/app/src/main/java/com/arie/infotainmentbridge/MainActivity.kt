package com.arie.infotainmentbridge

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

class MainActivity : Activity() {
    private lateinit var repository: ProjectionRepository
    private lateinit var status: TextView
    private lateinit var trace: TextView
    private lateinit var insight: TextView
    private lateinit var headUnit: TextView
    private var mediaPlaying = false
    private var routeActive = false
    private var currentProjection = "No active projection"
    private var carPlayScreen = "Home"
    private val timerHandler = Handler(Looper.getMainLooper())
    private var mediaRemainingSeconds = 134
    private var navigationRemainingSeconds = 14 * 60
    private var callDurationSeconds = 0
    private var callActive = false
    private val timerRunnable = object : Runnable {
        override fun run() {
            if (mediaPlaying && mediaRemainingSeconds > 0) {
                mediaRemainingSeconds -= 1
            }
            if (routeActive && navigationRemainingSeconds > 0) {
                navigationRemainingSeconds -= 1
            }
            if (callActive) {
                callDurationSeconds += 1
            }
            updateHeadUnit()
            timerHandler.postDelayed(this, 1_000)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        repository = ProjectionRepository()

        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(24), dp(20), dp(24))
            setBackgroundColor(Color.rgb(4, 10, 24))
        }

        content.addView(
            TextView(this).apply {
                text = "Connected Infotainment Bridge"
                textSize = 24f
                setTypeface(typeface, Typeface.BOLD)
                setTextColor(Color.WHITE)
            },
        )
        timerHandler.postDelayed(timerRunnable, 1_000)
        content.addView(
            TextView(this).apply {
                text = "Test the Kotlin → JNI → C++17 session lifecycle"
                textSize = 14f
                setTextColor(Color.rgb(148, 163, 184))
                setPadding(0, dp(4), 0, dp(18))
            },
        )
        status = TextView(this).apply {
            text = "READY\nChoose a projection and transport to begin."
            textSize = 16f
            setTextColor(Color.rgb(219, 234, 254))
            setTypeface(typeface, Typeface.BOLD)
            setPadding(dp(16), dp(16), dp(16), dp(16))
            setBackgroundColor(Color.rgb(15, 35, 58))
        }
        content.addView(status)

        headUnit = TextView(this).apply {
            text = "HEAD UNIT PREVIEW\nNo active projection"
            textSize = 18f
            gravity = Gravity.CENTER
            setTextColor(Color.WHITE)
            setTypeface(typeface, Typeface.BOLD)
            setPadding(dp(18), dp(28), dp(18), dp(28))
            layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
            ).apply { topMargin = dp(14) }
            setBackgroundColor(Color.rgb(2, 8, 23))
        }
        content.addView(headUnit)

        addSection(content, "Infotainment interactions")
        addButton(content, "Play / pause sample media", Color.rgb(8, 145, 178)) {
            mediaPlaying = !mediaPlaying
            updateHeadUnit()
            logInteraction(if (mediaPlaying) "Media playback started" else "Media playback paused")
        }
        addButton(content, "Start simulated route to Waterloo", Color.rgb(124, 58, 237)) {
            routeActive = !routeActive
            updateHeadUnit()
            logInteraction(if (routeActive) "Mock navigation route started" else "Mock navigation route ended")
        }
        addButton(content, "Accept simulated incoming call", Color.rgb(13, 148, 136)) {
            callActive = true
            callDurationSeconds = 0
            logInteraction("Incoming call accepted · media focus safely reduced")
            show(repository.interruptForNavigation())
        }

        addSection(content, "Projection scenarios")
        addButton(content, "Android Auto · Wi-Fi", Color.rgb(37, 99, 235)) {
            show(repository.connect(ProjectionKind.AndroidAuto, Transport.WiFi))
        }
        addButton(content, "CarPlay · USB", Color.rgb(37, 99, 235)) {
            show(
                repository.connect(ProjectionKind.CarPlay, Transport.Usb),
                "Apple-style vehicle UI is simulated locally; production CarPlay requires certified MFi/OEM integration.",
            )
        }
        addButton(content, "CarPlay · Wi-Fi (Mock)", Color.rgb(37, 99, 235)) {
            show(
                repository.connect(ProjectionKind.CarPlay, Transport.WiFi),
                "Wireless CarPlay presentation simulated with a native session and telemetry pipeline.",
            )
        }
        addButton(content, "Android Auto · Bluetooth", Color.rgb(37, 99, 235)) {
            show(repository.connect(ProjectionKind.AndroidAuto, Transport.Bluetooth))
        }

        addSection(content, "CarPlay UX mock")
        addButton(content, "Home · Maps · Audio · Messages", Color.rgb(71, 85, 105)) {
            openCarPlayMock("Home\nMaps · Audio · Messages · Phone · Calendar")
        }
        addButton(content, "Open Maps to Waterloo", Color.rgb(22, 163, 74)) {
            openCarPlayMock("Maps\n800 m on King St N\n14 min to Waterloo Innovation Hub")
        }
        addButton(content, "Preview message from Jordan", Color.rgb(34, 197, 94)) {
            openCarPlayMock("Messages\nJordan: “I’m outside.”\nQuick reply: “On my way.”")
        }
        addButton(content, "Ask voice assistant for route", Color.rgb(124, 58, 237)) {
            openCarPlayMock("Voice Assistant\nRoute found: Waterloo Innovation Hub\n12 km · 14 min")
        }

        addSection(content, "Audio and fault recovery")
        addButton(content, "Interrupt for navigation", Color.rgb(22, 163, 74)) {
            show(repository.interruptForNavigation())
        }
        addButton(content, "Restore projection media", Color.rgb(22, 163, 74)) {
            callActive = false
            callDurationSeconds = 0
            show(repository.restoreMedia())
        }
        addButton(content, "Simulate protocol timeout", Color.rgb(234, 88, 12)) {
            show(repository.simulateProtocolFault())
        }
        addButton(content, "Disconnect safely", Color.rgb(100, 116, 139)) {
            callActive = false
            show(repository.disconnect())
        }

        addSection(content, "Backend session insight")
        insight = TextView(this).apply {
            text = "Awaiting a session before quality analysis is available."
            textSize = 13f
            setTextColor(Color.rgb(191, 219, 254))
            setPadding(dp(14), dp(14), dp(14), dp(14))
            setBackgroundColor(Color.rgb(15, 35, 58))
        }
        content.addView(insight)

        addSection(content, "Session trace")
        trace = TextView(this).apply {
            text = "App initialized · Native engine ready"
            textSize = 12f
            setTextColor(Color.rgb(203, 213, 225))
            setPadding(dp(14), dp(14), dp(14), dp(14))
            setBackgroundColor(Color.rgb(2, 8, 23))
        }
        val traceScroller = ScrollView(this).apply {
            layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                dp(150),
            ).apply { topMargin = dp(4) }
            addView(trace)
        }
        content.addView(traceScroller)

        setContentView(
            ScrollView(this).apply {
                setBackgroundColor(Color.rgb(4, 10, 24))
                addView(content)
            },
        )
    }

    override fun onDestroy() {
        timerHandler.removeCallbacks(timerRunnable)
        repository.close()
        super.onDestroy()
    }

    private fun addButton(
        parent: ViewGroup,
        label: String,
        background: Int,
        action: () -> Unit,
    ) {
        parent.addView(
            Button(this).apply {
                text = label
                isAllCaps = false
                setTextColor(Color.WHITE)
                setBackgroundColor(background)
                layoutParams = LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT,
                ).apply { bottomMargin = dp(10) }
                setOnClickListener { action() }
            },
        )
    }

    private fun show(snapshot: SessionSnapshot, context: String? = null) {
        status.text = snapshot.display()
        status.setBackgroundColor(
            if (snapshot.state == "Faulted") {
                Color.rgb(69, 10, 10)
            } else {
                Color.rgb(15, 35, 58)
            },
        )
        trace.append("\n${snapshot.state} · ${snapshot.projection} · ${snapshot.transport}")
        trace.append("\n  ${snapshot.diagnostic}")
        insight.text = buildInsight(snapshot, context)
        updateHeadUnit(snapshot)
    }

    private fun addSection(parent: ViewGroup, title: String) {
        parent.addView(
            TextView(this).apply {
                text = title
                textSize = 12f
                gravity = Gravity.START
                setTypeface(typeface, Typeface.BOLD)
                setTextColor(Color.rgb(125, 211, 252))
                setPadding(0, dp(18), 0, dp(8))
            },
        )
    }

    private fun updateHeadUnit(snapshot: SessionSnapshot? = null) {
        if (snapshot?.state == "Idle") {
            mediaPlaying = false
            routeActive = false
            mediaRemainingSeconds = 134
            navigationRemainingSeconds = 14 * 60
            currentProjection = "No active projection"
        } else if (snapshot != null) {
            currentProjection = snapshot.projection
            if (snapshot.projection == "CarPlay") {
                carPlayScreen = "Home\nMaps · Audio · Messages · Phone · Calendar"
            }
        }
        val media = "♫ Night Drive — " +
            if (mediaPlaying) "playing" else "paused" +
            " · ${formatTimer(mediaRemainingSeconds)} remaining"
        val route = if (routeActive) {
            "↱ Waterloo · 12 km · ${((navigationRemainingSeconds + 59) / 60)} min"
        } else {
            "Navigation ready"
        }
        val call = if (callActive) "☎ Call with Jordan · ${formatTimer(callDurationSeconds)}" else ""
        headUnit.text = if (currentProjection == "CarPlay") {
            "$currentProjection mock\n\n$carPlayScreen\n\n$media\n$route\n$call"
        } else {
            "$currentProjection\n\n$media\n$route\n$call"
        }
    }

    private fun logInteraction(message: String) {
        trace.append("\nUI · $message")
    }

    private fun openCarPlayMock(screen: String) {
        show(
            repository.connect(ProjectionKind.CarPlay, Transport.WiFi),
            "Apple-style mock only: a production CarPlay session requires an iPhone, " +
                "MFi/OEM entitlement, certified vehicle hardware, and Apple interfaces.",
        )
        logInteraction("Opened CarPlay mock screen: ${screen.substringBefore('\n')}")
        carPlayScreen = screen
        currentProjection = "CarPlay"
        updateHeadUnit()
    }

    private fun buildInsight(snapshot: SessionSnapshot, context: String?): String {
        val quality = when {
            snapshot.state == "Faulted" -> "Action required: inspect protocol trace before reconnecting."
            snapshot.latencyMs <= 25 -> "Excellent: wired-class responsiveness for media and navigation."
            snapshot.latencyMs <= 60 -> "Healthy: suitable for normal projection with active monitoring."
            snapshot.latencyMs <= 100 -> "Watch: wireless latency is elevated; prioritize transport diagnostics."
            else -> "Degraded: recover or reconnect before resuming the customer flow."
        }
        return "$quality\n" +
            "Latency ${snapshot.latencyMs}ms · Signal ${snapshot.signalPercent}% · " +
            "Sessions ${snapshot.sessionCount} · Faults ${snapshot.faultCount}" +
            (context?.let { "\n$it" } ?: "")
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    private fun formatTimer(seconds: Int): String =
        "%d:%02d".format(seconds / 60, seconds % 60)
}
