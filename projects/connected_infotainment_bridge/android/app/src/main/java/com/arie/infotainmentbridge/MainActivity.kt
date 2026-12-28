package com.arie.infotainmentbridge

import android.app.Activity
import android.graphics.Typeface
import android.os.Bundle
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

class MainActivity : Activity() {
    private lateinit var repository: ProjectionRepository
    private lateinit var status: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        repository = ProjectionRepository()

        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(24), dp(20), dp(24))
        }

        content.addView(
            TextView(this).apply {
                text = "Connected Infotainment Bridge"
                textSize = 24f
                setTypeface(typeface, Typeface.BOLD)
            },
        )
        status = TextView(this).apply {
            text = "Choose a projection transport to begin."
            textSize = 16f
            setPadding(0, dp(20), 0, dp(20))
        }
        content.addView(status)

        addButton(content, "Connect Android Auto · Wi-Fi") {
            show(repository.connect(ProjectionKind.AndroidAuto, Transport.WiFi))
        }
        addButton(content, "Connect CarPlay · USB") {
            show(repository.connect(ProjectionKind.CarPlay, Transport.Usb))
        }
        addButton(content, "Connect Android Auto · Bluetooth") {
            show(repository.connect(ProjectionKind.AndroidAuto, Transport.Bluetooth))
        }
        addButton(content, "Simulate navigation interruption") {
            show(repository.interruptForNavigation())
        }
        addButton(content, "Restore projection media") {
            show(repository.restoreMedia())
        }
        addButton(content, "Disconnect") {
            show(repository.disconnect())
        }

        setContentView(content)
    }

    override fun onDestroy() {
        repository.close()
        super.onDestroy()
    }

    private fun addButton(
        parent: ViewGroup,
        label: String,
        action: () -> Unit,
    ) {
        parent.addView(
            Button(this).apply {
                text = label
                setOnClickListener { action() }
            },
        )
    }

    private fun show(snapshot: SessionSnapshot) {
        status.text = snapshot.display()
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()
}
