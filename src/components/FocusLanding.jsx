import { Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";
import AnalyticsOutlinedIcon from "@mui/icons-material/AnalyticsOutlined";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  getStoredPortfolioFocus,
  PORTFOLIO_FOCUSES,
  setStoredPortfolioFocus,
} from "../portfolioFocus";

const OPTIONS = [
  {
    focus: "data",
    icon: AnalyticsOutlinedIcon,
    title: "Data Analytics & Data Science",
    detail: "Machine learning, analytics engineering, experiments, forecasting, visualization, and decision intelligence.",
    accent: "#60a5fa",
    border: "rgba(96, 165, 250, 0.42)",
  },
  {
    focus: "software",
    icon: CodeRoundedIcon,
    title: "Software Engineering",
    detail: "Android, Kotlin, Java, C++, APIs, cloud systems, reliability, and end-to-end product engineering.",
    accent: "#4ade80",
    border: "rgba(74, 222, 128, 0.42)",
  },
];

export default function FocusLanding() {
  const navigate = useNavigate();
  const location = useLocation();
  const savedFocus = getStoredPortfolioFocus();
  const isExplicitChooser = new URLSearchParams(location.search).has("choose");

  if (savedFocus && !isExplicitChooser) {
    return <Navigate to={PORTFOLIO_FOCUSES[savedFocus].path} replace />;
  }

  const selectFocus = (focus) => {
    setStoredPortfolioFocus(focus);
    navigate(PORTFOLIO_FOCUSES[focus].path);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        px: { xs: 2, md: 5 },
        py: 5,
        position: "relative",
        overflow: "hidden",
        color: "#f8fafc",
        background:
          "radial-gradient(circle at 20% 15%, rgba(37, 99, 235, 0.28), transparent 36%), radial-gradient(circle at 85% 80%, rgba(22, 163, 74, 0.2), transparent 34%), #020817",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.045) 1px, transparent 1px)",
          backgroundSize: "42px 42px",
          maskImage: "linear-gradient(to bottom, black, transparent 88%)",
          pointerEvents: "none",
        }}
      />

      <Box sx={{ width: "100%", maxWidth: 1050, position: "relative", zIndex: 1 }}>
        <Stack alignItems="center" textAlign="center" spacing={2} sx={{ mb: { xs: 4, md: 6 } }}>
          <Chip
            label="Choose the perspective you want to explore"
            sx={{
              color: "#bfdbfe",
              bgcolor: "rgba(30, 64, 175, 0.28)",
              border: "1px solid rgba(96, 165, 250, 0.35)",
              fontWeight: 800,
            }}
          />
          <Typography
            component="h1"
            sx={{
              fontSize: "clamp(2.25rem, 7vw, 4.75rem)",
              lineHeight: 1,
              fontWeight: 900,
              letterSpacing: "-0.045em",
            }}
          >
            Arie DeKraker
          </Typography>
          <Typography
            variant="h5"
            sx={{
              maxWidth: 760,
              color: "#cbd5e1",
              lineHeight: 1.55,
              fontWeight: 500,
            }}
          >
            View a focused portfolio for the work that matters most to you.
          </Typography>
        </Stack>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3 }}>
          {OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <Paper
                key={option.focus}
                elevation={0}
                sx={{
                  p: { xs: 3, md: 4 },
                  minHeight: { md: 340 },
                  display: "flex",
                  flexDirection: "column",
                  color: "#f8fafc",
                  bgcolor: "rgba(15, 23, 42, 0.82)",
                  border: `1px solid ${option.border}`,
                  boxShadow: "0 24px 70px rgba(0, 0, 0, 0.36)",
                  backdropFilter: "blur(18px)",
                  transition: "transform 180ms ease, border-color 180ms ease",
                  "&:hover": {
                    transform: "translateY(-5px)",
                    borderColor: option.accent,
                  },
                }}
              >
                <Icon sx={{ color: option.accent, fontSize: 50, mb: 3 }} />
                <Typography variant="h4" sx={{ fontWeight: 850, mb: 2, lineHeight: 1.15 }}>
                  {option.title}
                </Typography>
                <Typography sx={{ color: "#b8c5d6", lineHeight: 1.75, mb: 4, flex: 1 }}>
                  {option.detail}
                </Typography>
                <Button
                  onClick={() => selectFocus(option.focus)}
                  variant="contained"
                  endIcon={<ArrowForwardRoundedIcon />}
                  sx={{
                    alignSelf: "stretch",
                    py: 1.5,
                    bgcolor: option.accent,
                    color: "#07111f",
                    fontSize: "1rem",
                    "&:hover": { bgcolor: option.accent, filter: "brightness(0.9)" },
                  }}
                >
                  Enter {option.title} view
                </Button>
              </Paper>
            );
          })}
        </Box>

        <Typography variant="caption" sx={{ display: "block", color: "#94a3b8", textAlign: "center", mt: 3 }}>
          You can switch views at any time from the header.
        </Typography>
      </Box>
    </Box>
  );
}
