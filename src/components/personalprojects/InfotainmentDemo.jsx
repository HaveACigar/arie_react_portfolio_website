import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import AndroidIcon from "@mui/icons-material/Android";
import BluetoothIcon from "@mui/icons-material/Bluetooth";
import CableIcon from "@mui/icons-material/Cable";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import DownloadIcon from "@mui/icons-material/Download";
import PhoneAndroidIcon from "@mui/icons-material/PhoneAndroid";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import WifiIcon from "@mui/icons-material/Wifi";

const INITIAL = {
  state: "Idle",
  projection: "No projection",
  transport: "Disconnected",
  audio: false,
  detail: "Choose a projection scenario to start the session.",
};

export default function InfotainmentDemo({ darkMode, apkUrl }) {
  const [session, setSession] = useState(INITIAL);
  const [trace, setTrace] = useState(["Native engine initialized"]);

  const statusColor = useMemo(() => {
    if (session.state === "Faulted") return "#f97316";
    if (session.state === "Interrupted") return "#f59e0b";
    if (session.state === "Projecting") return "#22c55e";
    return darkMode ? "#60a5fa" : "#2563eb";
  }, [darkMode, session.state]);

  const run = (next) => {
    setSession(next);
    setTrace((items) => [
      `${next.state} · ${next.projection} · ${next.transport}: ${next.detail}`,
      ...items,
    ].slice(0, 8));
  };

  const connect = (projection, transport) => run({
    state: "Projecting",
    projection,
    transport,
    audio: true,
    detail: `${projection} active over ${transport}; media owns audio focus.`,
  });

  const controls = [
    {
      label: "Android Auto · Wi-Fi",
      icon: WifiIcon,
      action: () => connect("Android Auto", "Wi-Fi"),
    },
    {
      label: "CarPlay · USB",
      icon: CableIcon,
      action: () => connect("CarPlay", "USB"),
    },
    {
      label: "Android Auto · Bluetooth",
      icon: BluetoothIcon,
      action: () => connect("Android Auto", "Bluetooth"),
    },
  ];

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 4 },
        mb: 5,
        borderRadius: 4,
        color: darkMode ? "#f8fafc" : "#0f172a",
        bgcolor: darkMode ? "#07111f" : "#f8fafc",
        border: darkMode
          ? "1px solid rgba(96,165,250,0.28)"
          : "1px solid rgba(37,99,235,0.22)",
      }}
    >
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" gap={2} sx={{ mb: 3 }}>
        <Box>
          <Chip
            icon={<AndroidIcon />}
            label="Interactive recruiter demo"
            sx={{
              mb: 1.5,
              fontWeight: 800,
              bgcolor: darkMode ? "rgba(34,197,94,0.14)" : "#dcfce7",
              color: darkMode ? "#86efac" : "#166534",
            }}
          />
          <Typography variant="h5" sx={{ fontWeight: 850, mb: 0.8 }}>
            Test the infotainment session lifecycle
          </Typography>
          <Typography sx={{ color: darkMode ? "#94a3b8" : "#64748b", lineHeight: 1.65 }}>
            Connect a projection mode, interrupt it for navigation, recover audio,
            simulate a protocol timeout, and disconnect safely.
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

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1.05fr 0.95fr" }, gap: 2.5 }}>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 4,
            color: "#e2e8f0",
            bgcolor: "#020817",
            border: `1px solid ${statusColor}55`,
            minHeight: 330,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={1} alignItems="center">
              <DirectionsCarIcon sx={{ color: statusColor }} />
              <Typography variant="overline" sx={{ color: "#94a3b8", fontWeight: 800 }}>
                Vehicle head unit
              </Typography>
            </Stack>
            <Chip label={session.state} size="small" sx={{ bgcolor: statusColor, color: "#04101d", fontWeight: 900 }} />
          </Stack>

          <Box sx={{ flex: 1, display: "grid", placeItems: "center", py: 3, textAlign: "center" }}>
            <Box>
              <PhoneAndroidIcon sx={{ fontSize: 58, color: statusColor, mb: 1.5 }} />
              <Typography variant="h6" sx={{ fontWeight: 850 }}>
                {session.projection}
              </Typography>
              <Typography variant="body2" sx={{ color: "#94a3b8", mt: 0.5 }}>
                {session.transport} · {session.audio ? "Audio focus active" : "Audio idle"}
              </Typography>
              <Typography sx={{ color: "#cbd5e1", maxWidth: 390, mt: 2, lineHeight: 1.6 }}>
                {session.detail}
              </Typography>
            </Box>
          </Box>

          <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap" useFlexGap>
            <Chip label="Kotlin UI" size="small" variant="outlined" />
            <Chip label="JNI boundary" size="small" variant="outlined" />
            <Chip label="C++17 state engine" size="small" variant="outlined" />
          </Stack>
        </Paper>

        <Box>
          <Typography variant="overline" sx={{ fontWeight: 850, color: darkMode ? "#7dd3fc" : "#1d4ed8" }}>
            Projection scenarios
          </Typography>
          <Stack spacing={1} sx={{ my: 1.25 }}>
            {controls.map((control) => {
              const Icon = control.icon;
              return (
                <Button key={control.label} onClick={control.action} variant="outlined" startIcon={<Icon />} sx={{ justifyContent: "flex-start", py: 1.1 }}>
                  {control.label}
                </Button>
              );
            })}
          </Stack>

          <Typography variant="overline" sx={{ fontWeight: 850, color: darkMode ? "#7dd3fc" : "#1d4ed8" }}>
            Fault and recovery actions
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 1.25, flexWrap: "wrap" }}>
            <Button
              onClick={() => run({
                ...session,
                state: "Interrupted",
                audio: false,
                detail: "Navigation prompt temporarily owns media focus.",
              })}
              size="small"
              variant="outlined"
              disabled={session.state !== "Projecting"}
            >
              Interrupt
            </Button>
            <Button
              onClick={() => run({
                ...session,
                state: "Projecting",
                audio: true,
                detail: "Projection resumed after navigation interruption.",
              })}
              size="small"
              variant="outlined"
              disabled={session.state !== "Interrupted"}
            >
              Restore
            </Button>
            <Button
              onClick={() => run({
                ...session,
                state: "Faulted",
                audio: false,
                detail: "Protocol acknowledgement timed out; audio focus was released.",
              })}
              size="small"
              color="warning"
              startIcon={<WarningAmberIcon />}
            >
              Simulate fault
            </Button>
            <Button
              onClick={() => {
                run({
                  state: "Idle",
                  projection: "No projection",
                  transport: "Disconnected",
                  audio: false,
                  detail: "Phone projection disconnected safely.",
                });
              }}
              size="small"
              startIcon={<RestartAltIcon />}
            >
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
              maxHeight: 150,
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
        </Box>
      </Box>
    </Paper>
  );
}
