import { Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import EngineeringOutlinedIcon from "@mui/icons-material/EngineeringOutlined";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import PsychologyAltOutlinedIcon from "@mui/icons-material/PsychologyAltOutlined";
import RocketLaunchOutlinedIcon from "@mui/icons-material/RocketLaunchOutlined";

const STEPS = [
  {
    number: "01",
    label: "Start with finance AI",
    detail: "See a decision cockpit with finance marts, scenarios, anomaly review, account risk, and executive actions.",
    icon: AccountTreeOutlinedIcon,
    href: "/personal-projects/snowflake-finance-ai-command-center",
    cta: "Open finance AI",
  },
  {
    number: "02",
    label: "Verify production AI",
    detail: "Review a grounded RAG system with persistent retrieval, citations, evidence confidence, and abuse controls.",
    icon: PsychologyAltOutlinedIcon,
    href: "/personal-projects/rag-ops-platform",
    cta: "Open RAG project",
  },
  {
    number: "03",
    label: "Verify engineering depth",
    detail: "Review backend, ML deployment, cloud architecture, and seven-plus years of Ford engineering experience.",
    icon: EngineeringOutlinedIcon,
    href: "/software-engineering",
    cta: "Review engineering",
  },
];

export default function RecruiterJourney({ darkMode }) {
  return (
    <Paper
      className="modern-section recruiter-journey"
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 4 },
        borderRadius: 4,
        border: darkMode ? "1px solid rgba(148,163,184,0.25)" : "1px solid rgba(37,99,235,0.18)",
        background: darkMode
          ? "linear-gradient(145deg, rgba(15,23,42,0.96), rgba(30,41,59,0.88))"
          : "linear-gradient(145deg, rgba(239,246,255,0.98), rgba(255,255,255,0.98))",
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2, flexWrap: "wrap", mb: 3 }}>
        <Box sx={{ maxWidth: 780 }}>
          <Chip
            icon={<RocketLaunchOutlinedIcon />}
            label="Recruiter fast path · 3 stops"
            sx={{
              mb: 1.5,
              fontWeight: 800,
              bgcolor: darkMode ? "rgba(14,165,233,0.16)" : "rgba(219,234,254,0.92)",
              color: darkMode ? "#7dd3fc" : "#1d4ed8",
            }}
          />
          <Typography variant="h4" sx={{ fontWeight: 850, mb: 1 }}>
            The quickest route to my strongest evidence
          </Typography>
          <Typography variant="body1" sx={{ color: darkMode ? "#cbd5e1" : "#475569", lineHeight: 1.75 }}>
            Follow this sequence for a clear view of production AI, decision-oriented analytics,
            and the backend systems experience behind them.
          </Typography>
        </Box>
        <Button
          component={Link}
          to="/personal-projects"
          variant="contained"
          endIcon={<ArrowForwardIcon />}
          sx={{ px: 3, alignSelf: "center" }}
        >
          Browse all 16 projects
        </Button>
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 2 }}>
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <Paper
              key={step.number}
              className="modern-card-hover"
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 3,
                bgcolor: darkMode ? "rgba(8,15,30,0.72)" : "rgba(255,255,255,0.9)",
                border: darkMode ? "1px solid rgba(148,163,184,0.2)" : "1px solid rgba(148,163,184,0.22)",
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Icon sx={{ color: darkMode ? "#7dd3fc" : "#1976d2", fontSize: 31 }} />
                <Typography variant="h4" sx={{ fontWeight: 900, color: darkMode ? "rgba(148,163,184,0.3)" : "rgba(100,116,139,0.22)" }}>
                  {step.number}
                </Typography>
              </Stack>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                {step.label}
              </Typography>
              <Typography variant="body2" sx={{ color: darkMode ? "#b8c5d6" : "#526173", lineHeight: 1.65, minHeight: { md: 92 } }}>
                {step.detail}
              </Typography>
              <Button
                component={Link}
                to={step.href}
                endIcon={<ArrowForwardIcon />}
                sx={{ mt: 2, px: 0, justifyContent: "flex-start" }}
              >
                {step.cta}
              </Button>
            </Paper>
          );
        })}
      </Box>
    </Paper>
  );
}
