import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import AndroidIcon from "@mui/icons-material/Android";
import AppsIcon from "@mui/icons-material/Apps";
import BluetoothIcon from "@mui/icons-material/Bluetooth";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CableIcon from "@mui/icons-material/Cable";
import CallIcon from "@mui/icons-material/Call";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import DownloadIcon from "@mui/icons-material/Download";
import MapIcon from "@mui/icons-material/Map";
import MessageIcon from "@mui/icons-material/Message";
import MicIcon from "@mui/icons-material/Mic";
import MusicNoteIcon from "@mui/icons-material/MusicNote";
import NavigationIcon from "@mui/icons-material/Navigation";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import WifiIcon from "@mui/icons-material/Wifi";

const INITIAL = {
  state: "Idle",
  projection: "No projection",
  transport: "Disconnected",
  audio: false,
  latency: 0,
  signal: 0,
  sessions: 0,
  faults: 0,
  detail: "Choose a projection scenario to start the session.",
};

const PROFILES = {
  "Android Auto · Wi-Fi": {
    projection: "Android Auto",
    transport: "Wi-Fi",
    latency: 41,
    signal: 91,
  },
  "CarPlay · Wireless Mock": {
    projection: "CarPlay",
    transport: "Wi-Fi",
    latency: 46,
    signal: 88,
  },
  "CarPlay · USB Mock": {
    projection: "CarPlay",
    transport: "USB",
    latency: 18,
    signal: 100,
  },
  "Android Auto · Bluetooth": {
    projection: "Android Auto",
    transport: "Bluetooth",
    latency: 72,
    signal: 82,
  },
};

export default function InfotainmentDemo({ darkMode, apkUrl }) {
  const [session, setSession] = useState(INITIAL);
  const [trace, setTrace] = useState(["Native engine initialized"]);
  const [screen, setScreen] = useState("Home");
  const [playing, setPlaying] = useState(true);
  const [destination, setDestination] = useState("Waterloo Innovation Hub");
  const [carPlayApp, setCarPlayApp] = useState("Home");
  const [voicePrompt, setVoicePrompt] = useState("What can I help you with?");
  const [mediaRemaining, setMediaRemaining] = useState(134);
  const [navigationRemaining, setNavigationRemaining] = useState(14 * 60);
  const [callDuration, setCallDuration] = useState(0);

  const active = session.state === "Projecting";
  const carPlay = session.projection === "CarPlay";
  const statusColor = useMemo(() => {
    if (session.state === "Faulted") return "#f97316";
    if (session.state === "Interrupted") return "#f59e0b";
    if (active) return "#22c55e";
    return darkMode ? "#60a5fa" : "#2563eb";
  }, [active, darkMode, session.state]);

  useEffect(() => {
    if (!active || !playing || mediaRemaining <= 0) return undefined;
    const timer = window.setInterval(() => {
      setMediaRemaining((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, mediaRemaining, playing]);

  useEffect(() => {
    if (!active || navigationRemaining <= 0) return undefined;
    const timer = window.setInterval(() => {
      setNavigationRemaining((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, navigationRemaining]);

  useEffect(() => {
    if (screen !== "Incoming Call") return undefined;
    const timer = window.setInterval(() => {
      setCallDuration((seconds) => seconds + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen]);

  const addTrace = (message) => {
    setTrace((items) => [message, ...items].slice(0, 9));
  };

  const run = (next, message) => {
    setSession(next);
    addTrace(message || `${next.state} · ${next.projection} · ${next.transport}: ${next.detail}`);
  };

  const connect = (label) => {
    const profile = PROFILES[label];
    run({
      ...session,
      ...profile,
      state: "Projecting",
      audio: true,
      sessions: session.sessions + 1,
      detail: `${profile.projection} projection active over ${profile.transport}.`,
    });
    setScreen(profile.projection === "CarPlay" ? "CarPlay Home" : "Android Auto Home");
    setCarPlayApp("Home");
    setPlaying(true);
    setMediaRemaining(134);
    setNavigationRemaining(14 * 60);
  };

  const interruptForCall = () => {
    if (!active) return;
    run(
      {
        ...session,
        state: "Interrupted",
        audio: false,
        latency: session.latency + 12,
        detail: "Incoming call temporarily owns audio focus; navigation remains available.",
      },
      "UI → repository → JNI: incoming-call focus arbitration",
    );
    setScreen("Incoming Call");
    setCallDuration(0);
  };

  const restore = () => {
    if (session.state !== "Interrupted") return;
    run({
      ...session,
      state: "Projecting",
      audio: true,
      latency: Math.max(0, session.latency - 12),
      detail: "Media and navigation resumed after safe audio-focus handoff.",
    });
    setScreen(carPlay ? "CarPlay Home" : "Android Auto Home");
    setCallDuration(0);
  };

  const simulateFault = () => {
    run(
      {
        ...session,
        state: "Faulted",
        audio: false,
        latency: 999,
        signal: 0,
        faults: session.faults + 1,
        detail: "Protocol acknowledgement timed out; audio focus was released and the trace was preserved.",
      },
      "Native diagnostic: protocol acknowledgement timeout",
    );
    setScreen("Connection Issue");
  };

  const disconnect = () => {
    run({
      ...INITIAL,
      sessions: session.sessions,
      faults: session.faults,
      detail: "Phone projection disconnected safely.",
    });
    setScreen("Home");
    setMediaRemaining(134);
    setNavigationRemaining(14 * 60);
    setCallDuration(0);
  };

  const quality = session.state === "Faulted"
    ? "Action required"
    : session.latency <= 25 && session.signal >= 95
      ? "Excellent"
      : session.latency <= 60 && session.signal >= 85
        ? "Healthy"
        : session.state === "Idle"
          ? "Awaiting session"
          : "Monitor";

  const controls = [
    ["Android Auto · Wi-Fi", WifiIcon],
    ["CarPlay · Wireless Mock", WifiIcon],
    ["CarPlay · USB Mock", CableIcon],
    ["Android Auto · Bluetooth", BluetoothIcon],
  ];

  const carPlayApps = [
    ["Home", AppsIcon, "#f8fafc", "#475569"],
    ["Maps", MapIcon, "#f8fafc", "#16a34a"],
    ["Audio", MusicNoteIcon, "#f8fafc", "#f43f5e"],
    ["Messages", MessageIcon, "#f8fafc", "#22c55e"],
    ["Phone", CallIcon, "#f8fafc", "#0ea5e9"],
    ["Calendar", CalendarMonthIcon, "#f8fafc", "#ef4444"],
  ];

  const openCarPlayApp = (app) => {
    setCarPlayApp(app);
    setVoicePrompt("What can I help you with?");
    addTrace(`CarPlay mock: opened ${app}`);
  };

  const formatTimer = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return `${minutes}:${String(remainder).padStart(2, "0")}`;
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 4 },
        mb: 5,
        borderRadius: 4,
        color: darkMode ? "#f8fafc" : "#0f172a",
        bgcolor: darkMode ? "#07111f" : "#f8fafc",
        border: darkMode ? "1px solid rgba(96,165,250,0.28)" : "1px solid rgba(37,99,235,0.22)",
      }}
    >
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" gap={2} sx={{ mb: 3 }}>
        <Box>
          <Chip
            icon={<AndroidIcon />}
            label="Interactive Android + CarPlay simulator"
            sx={{
              mb: 1.5,
              fontWeight: 800,
              bgcolor: darkMode ? "rgba(34,197,94,0.14)" : "#dcfce7",
              color: darkMode ? "#86efac" : "#166534",
            }}
          />
          <Typography variant="h5" sx={{ fontWeight: 850, mb: 0.8 }}>
            Explore the feature from driver UI to backend insight
          </Typography>
          <Typography sx={{ color: darkMode ? "#94a3b8" : "#64748b", lineHeight: 1.65 }}>
            Test a polished head-unit experience, audio and call focus, mock CarPlay,
            transport recovery, and the native telemetry that explains each outcome.
          </Typography>
        </Box>
        <Button
          href={apkUrl}
          download
          variant="contained"
          color="success"
          startIcon={<DownloadIcon />}
          sx={{ alignSelf: { xs: "stretch", md: "center" }, px: 3, py: 1.15 }}
        >
          Download Android APK
        </Button>
      </Stack>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1.1fr 0.9fr" }, gap: 2.5 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            borderRadius: 5,
            color: "#e2e8f0",
            bgcolor: "#020817",
            border: `1px solid ${statusColor}55`,
            minHeight: 430,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={1} alignItems="center">
              <DirectionsCarIcon sx={{ color: statusColor }} />
              <Typography variant="overline" sx={{ color: "#94a3b8", fontWeight: 800 }}>
                12.3" Vehicle head unit
              </Typography>
            </Stack>
            <Chip label={session.state} size="small" sx={{ bgcolor: statusColor, color: "#04101d", fontWeight: 900 }} />
          </Stack>

          <Box
            sx={{
              mt: 2,
              p: 2,
              flex: 1,
              borderRadius: 3,
              background: "linear-gradient(145deg, rgba(15,23,42,0.98), rgba(30,41,59,0.95))",
              border: "1px solid rgba(148,163,184,0.22)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 850 }}>
                {carPlay ? "CarPlay Dashboard" : session.projection === "Android Auto" ? "Android Auto Dashboard" : "Ready to Connect"}
              </Typography>
              <Chip
                label={carPlay ? "Apple-style mock UI" : session.projection}
                size="small"
                icon={carPlay ? <PhoneIphoneIcon /> : undefined}
                sx={{ bgcolor: "rgba(148,163,184,0.13)", color: "#e2e8f0" }}
              />
            </Stack>

            {carPlay && (
              <Box sx={{ mb: 1.5 }}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(6, minmax(54px, 1fr))",
                    gap: 1,
                    overflowX: "auto",
                    pb: 1,
                  }}
                >
                  {carPlayApps.map(([name, Icon, color, background]) => (
                    <Button
                      key={name}
                      onClick={() => openCarPlayApp(name)}
                      aria-pressed={carPlayApp === name}
                      sx={{
                        minWidth: 54,
                        minHeight: 64,
                        px: 0.6,
                        py: 0.9,
                        borderRadius: 3,
                        display: "flex",
                        flexDirection: "column",
                        gap: 0.35,
                        color,
                        bgcolor: background,
                        border: carPlayApp === name ? "3px solid #fff" : "3px solid transparent",
                        "&:hover": { bgcolor: background, filter: "brightness(1.08)" },
                      }}
                    >
                      <Icon sx={{ fontSize: 27 }} />
                      <Typography variant="caption" sx={{ fontSize: 10, fontWeight: 800 }}>
                        {name}
                      </Typography>
                    </Button>
                  ))}
                </Box>

                {carPlayApp !== "Home" && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      mb: 1.25,
                      color: "#e2e8f0",
                      borderRadius: 3,
                      bgcolor: "rgba(2, 8, 23, 0.82)",
                      border: "1px solid rgba(148,163,184,0.24)",
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 1.2 }}>
                      {carPlayApp === "Maps" && <MapIcon sx={{ color: "#4ade80" }} />}
                      {carPlayApp === "Audio" && <MusicNoteIcon sx={{ color: "#fb7185" }} />}
                      {carPlayApp === "Messages" && <MessageIcon sx={{ color: "#4ade80" }} />}
                      {carPlayApp === "Phone" && <CallIcon sx={{ color: "#38bdf8" }} />}
                      {carPlayApp === "Calendar" && <CalendarMonthIcon sx={{ color: "#f87171" }} />}
                      <Typography variant="h6" sx={{ fontWeight: 850 }}>{carPlayApp}</Typography>
                    </Stack>

                    {carPlayApp === "Maps" && (
                      <>
                        <Typography sx={{ fontWeight: 800 }}>Continue on King Street N</Typography>
                        <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                          800 m · 12 km to {destination} · 14 min remaining
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={68}
                          color="success"
                          sx={{ mt: 1.5, height: 7, borderRadius: 999 }}
                        />
                      </>
                    )}
                    {carPlayApp === "Audio" && (
                      <>
                        <Typography sx={{ fontWeight: 800 }}>Night Drive</Typography>
                        <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                          Driver playlist · {playing ? "Playing" : "Paused"} · {formatTimer(mediaRemaining)} remaining
                        </Typography>
                      </>
                    )}
                    {carPlayApp === "Messages" && (
                      <>
                        <Typography sx={{ fontWeight: 800 }}>Jordan: “I’m outside.”</Typography>
                        <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                          Tap Play to hear the mock message; Reply uses a predefined safe response.
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
                          <Button size="small" variant="outlined" onClick={() => addTrace("CarPlay mock: read incoming message aloud")}>
                            Play
                          </Button>
                          <Button size="small" variant="contained" onClick={() => addTrace("CarPlay mock: sent ‘On my way.’")}>
                            Send “On my way”
                          </Button>
                        </Stack>
                      </>
                    )}
                    {carPlayApp === "Phone" && (
                      <>
                        <Typography sx={{ fontWeight: 800 }}>Jordan Chen · Mobile</Typography>
                        <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                          Recent call · 3 minutes ago
                        </Typography>
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<CallIcon />}
                          sx={{ mt: 1.25 }}
                          onClick={interruptForCall}
                        >
                          Simulate call
                        </Button>
                      </>
                    )}
                    {carPlayApp === "Calendar" && (
                      <>
                        <Typography sx={{ fontWeight: 800 }}>                        10:30 · Connected Systems Review</Typography>
                        <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                          Waterloo Innovation Hub · 14-minute drive · traffic currently light
                        </Typography>
                      </>
                    )}
                  </Paper>
                )}

                <Stack direction="row" spacing={1} alignItems="center">
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<MicIcon />}
                    disabled={!active}
                    onClick={() => {
                      const next = voicePrompt.includes("What can")
                        ? "I found a 14-minute route to the Waterloo Innovation Hub."
                        : "What can I help you with?";
                      setVoicePrompt(next);
                      addTrace(`Voice mock: ${next}`);
                    }}
                  >
                    Voice
                  </Button>
                  <Typography variant="body2" sx={{ color: "#cbd5e1" }}>{voicePrompt}</Typography>
                </Stack>
              </Box>
            )}

            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.25, flex: 1 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 3,
                  color: "#e2e8f0",
                  bgcolor: "rgba(37,99,235,0.18)",
                  border: "1px solid rgba(96,165,250,0.24)",
                }}
              >
                <MusicNoteIcon sx={{ color: "#93c5fd", mb: 1 }} />
                <Typography variant="caption" sx={{ display: "block", color: "#94a3b8" }}>
                  Now playing
                </Typography>
                <Typography sx={{ fontWeight: 800, mt: 0.4 }}>
                  Night Drive
                </Typography>
                <Typography variant="body2" sx={{ color: "#cbd5e1", mb: 1.2 }}>
                  {playing ? `Playing · ${formatTimer(mediaRemaining)} remaining` : `Paused · ${formatTimer(mediaRemaining)} remaining`}
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  disabled={!active}
                  onClick={() => {
                    setPlaying((value) => !value);
                    addTrace(`UI: media ${playing ? "paused" : "resumed"}`);
                  }}
                >
                  {playing ? "Pause" : "Play"}
                </Button>
              </Paper>

              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 3,
                  color: "#e2e8f0",
                  bgcolor: "rgba(22,163,74,0.14)",
                  border: "1px solid rgba(74,222,128,0.22)",
                }}
              >
                <NavigationIcon sx={{ color: "#86efac", mb: 1 }} />
                <Typography variant="caption" sx={{ display: "block", color: "#94a3b8" }}>
                  Navigation
                </Typography>
                <Typography sx={{ fontWeight: 800, mt: 0.4 }}>
                  {destination}
                </Typography>
                <Typography variant="body2" sx={{ color: "#cbd5e1", mb: 1.2 }}>
                  12 km · {Math.ceil(navigationRemaining / 60)} min · Next turn in 800 m
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  disabled={!active}
                  onClick={() => {
                    const next = destination === "Waterloo Innovation Hub"
                      ? "Home · Waterloo"
                      : "Waterloo Innovation Hub";
                    setDestination(next);
                    setNavigationRemaining(next === "Home · Waterloo" ? 8 * 60 : 14 * 60);
                    addTrace(`UI: mock route changed to ${next}`);
                  }}
                >
                  Change route
                </Button>
              </Paper>

              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 3,
                  color: "#e2e8f0",
                  bgcolor: "rgba(124,58,237,0.14)",
                  border: "1px solid rgba(167,139,250,0.22)",
                  gridColumn: { xs: "auto", sm: "1 / -1" },
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                  <Box>
                    <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                      Audio focus test
                    </Typography>
                    <Typography sx={{ fontWeight: 800 }}>
                      {screen === "Incoming Call"
                        ? `Call with Jordan · ${formatTimer(callDuration)}`
                        : "No active call"}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    variant="outlined"
                    color="warning"
                    startIcon={<CallIcon />}
                    disabled={!active}
                    onClick={interruptForCall}
                  >
                    Simulate call
                  </Button>
                </Stack>
              </Paper>
            </Box>
          </Box>

          <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
            <Chip label="Accessible controls" size="small" variant="outlined" />
            <Chip label="Driver-safe hierarchy" size="small" variant="outlined" />
            <Chip label="Mock CarPlay workflow" size="small" variant="outlined" />
          </Stack>
        </Paper>

        <Box>
          <Typography variant="overline" sx={{ fontWeight: 850, color: darkMode ? "#7dd3fc" : "#1d4ed8" }}>
            Projection scenarios
          </Typography>
          <Stack spacing={1} sx={{ my: 1.25 }}>
            {controls.map(([label, Icon]) => (
              <Button
                key={label}
                onClick={() => connect(label)}
                variant={session.projection === PROFILES[label].projection && session.transport === PROFILES[label].transport ? "contained" : "outlined"}
                startIcon={<Icon />}
                sx={{ justifyContent: "flex-start", py: 1.1 }}
              >
                {label}
              </Button>
            ))}
          </Stack>

          <Paper elevation={0} sx={{ p: 2, borderRadius: 3, mt: 2, bgcolor: darkMode ? "#0f172a" : "#eff6ff" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography sx={{ fontWeight: 850 }}>Backend session insight</Typography>
              <Chip label={quality} size="small" color={quality === "Action required" ? "warning" : "success"} />
            </Stack>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 1.5, my: 1.75 }}>
              {[
                ["Latency", session.latency ? `${session.latency} ms` : "—"],
                ["Signal", session.signal ? `${session.signal}%` : "—"],
                ["Sessions", session.sessions],
                ["Faults", session.faults],
              ].map(([label, value]) => (
                <Box key={label}>
                  <Typography variant="caption" sx={{ color: darkMode ? "#94a3b8" : "#64748b" }}>{label}</Typography>
                  <Typography sx={{ fontWeight: 850 }}>{value}</Typography>
                </Box>
              ))}
            </Box>
            <LinearProgress
              variant="determinate"
              value={session.signal}
              color={session.signal < 85 ? "warning" : "primary"}
              sx={{ height: 7, borderRadius: 999 }}
            />
            <Typography variant="body2" sx={{ color: darkMode ? "#cbd5e1" : "#475569", mt: 1.2, lineHeight: 1.55 }}>
              {session.detail}
            </Typography>
          </Paper>

          <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: "wrap" }}>
            <Button
              onClick={restore}
              size="small"
              variant="contained"
              disabled={session.state !== "Interrupted"}
              startIcon={<CallIcon />}
            >
              End call
            </Button>
            <Button
              onClick={simulateFault}
              size="small"
              color="warning"
              startIcon={<WarningAmberIcon />}
            >
              Simulate fault
            </Button>
            <Button onClick={disconnect} size="small" startIcon={<RestartAltIcon />}>
              Disconnect
            </Button>
          </Stack>

          <Paper
            component="pre"
            elevation={0}
            sx={{
              mt: 2,
              mb: 0,
              p: 1.75,
              maxHeight: 175,
              overflow: "auto",
              color: darkMode ? "#bfdbfe" : "#1e3a8a",
              bgcolor: darkMode ? "#020617" : "#eff6ff",
              border: darkMode ? "1px solid #1e293b" : "1px solid #bfdbfe",
              fontSize: 12,
              lineHeight: 1.55,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {trace.join("\n")}
          </Paper>
          <Typography variant="caption" sx={{ display: "block", mt: 1.2, color: darkMode ? "#94a3b8" : "#64748b", lineHeight: 1.6 }}>
            Why this is a mock: CarPlay is a certified phone-to-vehicle protocol controlled by Apple.
            A normal Android APK cannot initiate a real CarPlay session because Android devices
            cannot act as iPhones, and both the phone-facing and vehicle-facing implementations
            require Apple-authorized interfaces, MFi/OEM entitlement, certified hardware, and
            conformance testing. This demo models the UX, adapter boundary, audio focus,
            transport policy, and diagnostics without misrepresenting proprietary connectivity.
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}
