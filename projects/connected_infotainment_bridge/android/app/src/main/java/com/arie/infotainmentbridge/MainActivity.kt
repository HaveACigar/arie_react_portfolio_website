package com.arie.infotainmentbridge

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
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

        addSection(content, "Projection scenarios")
        addButton(content, "Android Auto · Wi-Fi", Color.rgb(37, 99, 235)) {
            show(repository.connect(ProjectionKind.AndroidAuto, Transport.WiFi))
        }
        addButton(content, "CarPlay · USB", Color.rgb(37, 99, 235)) {
            show(repository.connect(ProjectionKind.CarPlay, Transport.Usb))
        }
        addButton(content, "Android Auto · Bluetooth", Color.rgb(37, 99, 235)) {
            show(repository.connect(ProjectionKind.AndroidAuto, Transport.Bluetooth))
        }

        addSection(content, "Audio and fault recovery")
        addButton(content, "Interrupt for navigation", Color.rgb(22, 163, 74)) {
            show(repository.interruptForNavigation())
        }
        addButton(content, "Restore projection media", Color.rgb(22, 163, 74)) {
            show(repository.restoreMedia())
        }
        addButton(content, "Simulate protocol timeout", Color.rgb(234, 88, 12)) {
            show(repository.simulateProtocolFault())
        }
        addButton(content, "Disconnect safely", Color.rgb(100, 116, 139)) {
            show(repository.disconnect())
        }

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

    private fun show(snapshot: SessionSnapshot) {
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

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()
}
