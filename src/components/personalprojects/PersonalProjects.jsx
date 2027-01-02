import { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Box, Typography, Paper, Chip, Button, Stack, TextField,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ScienceIcon from "@mui/icons-material/Science";
import GitHubIcon from "@mui/icons-material/GitHub";
import { ThemeContext } from "../../context";
import { personalProjects } from "../../data";
import {
  getStoredPortfolioFocus,
  isProjectInFocus,
  PORTFOLIO_FOCUSES,
} from "../../portfolioFocus";
import { getProjectInsight, getProjectTypes } from "./projectInsights";
import "./personalProjects.scss";

/**
 * Landing page for self-directed projects in the active portfolio focus.
 *
 * Route: /personal-projects
 */
export default function PersonalProjects() {
  const theme = useContext(ThemeContext);
  const darkMode = theme.state.darkMode;
  const [query, setQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const focus = getStoredPortfolioFocus();
  const focusedProjects = useMemo(
    () => personalProjects.filter((project) => isProjectInFocus(project, focus)),
    [focus]
  );
  const projectTypes = useMemo(() => getProjectTypes(focusedProjects), [focusedProjects]);
  const visibleProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return focusedProjects.filter((project) => {
      const insight = getProjectInsight(project);
      const typeMatch = selectedType === "All" || insight.type === selectedType;
      const searchText = [
        project.title,
        project.subtitle,
        project.description,
        insight.decision,
        insight.audience,
        ...(project.tech || []),
      ].join(" ").toLowerCase();
      return typeMatch && (!normalizedQuery || searchText.includes(normalizedQuery));
    });
  }, [focusedProjects, query, selectedType]);

  return (
    <Box
      className="personal-projects-page"
      sx={{
        minHeight: "100vh",
        pt: 10,
        pb: 6,
        px: { xs: 2, md: 6 },
        color: darkMode ? "#f5f5f5" : "#222",
      }}
    >
      <Box sx={{ maxWidth: 1100, mx: "auto" }}>
        {/* Back navigation */}
        <Button
          component={Link}
          to={focus ? `${PORTFOLIO_FOCUSES[focus].path}#projects` : "/?choose=1"}
          startIcon={<ArrowBackIcon />}
          sx={{ mb: 3, fontWeight: 600, textTransform: "none" }}
        >
          Back to Home
        </Button>

        {/* Page header */}
        <Box sx={{ textAlign: "center", mb: 6 }}>
          <ScienceIcon
            sx={{
              fontSize: 48,
              color: darkMode ? "#90caf9" : "#1976d2",
              mb: 1,
            }}
          />
          <Typography
            variant="h3"
            sx={{ fontWeight: 800, mb: 1 }}
          >
            {focus ? `${PORTFOLIO_FOCUSES[focus].label} Projects` : "My Personal Projects"}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              maxWidth: 750,
              mx: "auto",
              color: darkMode ? "#bbb" : "#555",
              lineHeight: 1.7,
            }}
          >
            Explore only the projects relevant to your selected portfolio view,
            including the decision each supports and the evidence it produces.
          </Typography>
        </Box>

        <Paper
          elevation={1}
          sx={{
            p: 2.5,
            mb: 3,
            borderRadius: 3,
            background: darkMode ? "#20252c" : "#fff",
            border: darkMode ? "1px solid #334155" : "1px solid #dbeafe",
          }}
        >
          <TextField
            fullWidth
            size="small"
            label="Search by skill, outcome, technology, or audience"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            sx={{ mb: 2 }}
          />
          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
            {projectTypes.map((type) => (
              <Chip
                key={type}
                label={type}
                clickable
                onClick={() => setSelectedType(type)}
                color={selectedType === type ? "primary" : "default"}
                variant={selectedType === type ? "filled" : "outlined"}
                sx={{ fontWeight: 700 }}
              />
            ))}
          </Stack>
          <Typography variant="caption" sx={{ mt: 1.5, display: "block", color: darkMode ? "#94a3b8" : "#64748b" }}>
            Showing {visibleProjects.length} of {focusedProjects.length} projects
          </Typography>
        </Paper>

        {/* Project cards grid */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 3,
          }}
        >
          {visibleProjects.map((project) => {
            const insight = getProjectInsight(project);
            return (
            <Paper
              key={project.id}
              elevation={3}
              sx={{
                p: 3,
                borderRadius: 3,
                background: darkMode ? "#2a2a2a" : "#fff",
                border: darkMode ? "1px solid #444" : "1px solid #e3f0ff",
                display: "flex",
                flexDirection: "column",
                transition: "transform 0.2s, box-shadow 0.2s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: darkMode
                    ? "0 8px 24px rgba(144,202,249,0.12)"
                    : "0 8px 24px rgba(25,118,210,0.12)",
                },
              }}
            >
              {/* Title & status */}
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 700, color: darkMode ? "#e0e0e0" : "#222", flex: 1 }}
                >
                  {project.title}
                </Typography>
                <Chip
                  label={project.status}
                  size="small"
                  sx={{
                    ml: 1, fontWeight: 600, fontSize: "0.7rem",
                    bgcolor: project.status === "Complete"
                      ? (darkMode ? "#0d47a1" : "#e3f2fd")
                      : (darkMode ? "#1b5e20" : "#e8f5e9"),
                    color: project.status === "Complete"
                      ? (darkMode ? "#90caf9" : "#1565c0")
                      : (darkMode ? "#81c784" : "#2e7d32"),
                  }}
                />
              </Box>

              {/* Subtitle */}
              <Typography
                variant="subtitle2"
                sx={{ color: darkMode ? "#90caf9" : "#1976d2", fontWeight: 600, mb: 1 }}
              >
                {project.subtitle}
              </Typography>

              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1, mb: 1.5 }}>
                <Chip label={insight.type} size="small" color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
                <Chip label={insight.audience} size="small" sx={{ fontWeight: 600 }} />
              </Stack>

              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  mb: 2,
                  borderRadius: 2,
                  bgcolor: darkMode ? "#152033" : "#eff6ff",
                  border: darkMode ? "1px solid #334155" : "1px solid #bfdbfe",
                }}
              >
                <Typography variant="caption" sx={{ display: "block", fontWeight: 800, color: darkMode ? "#90caf9" : "#1d4ed8", mb: 0.4 }}>
                  Decision this project supports
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: darkMode ? "#dbeafe" : "#1e3a8a", lineHeight: 1.5 }}>
                  {insight.decision}
                </Typography>
              </Paper>

              {/* Description */}
              <Typography
                variant="body2"
                sx={{ color: darkMode ? "#bbb" : "#555", mb: 2, lineHeight: 1.6, flex: 1 }}
              >
                {project.description}
              </Typography>

              {/* Tech chips */}
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.6, mb: 2 }}>
                {project.tech.map((t) => (
                  <Chip
                    key={t}
                    label={t}
                    size="small"
                    sx={{
                      fontWeight: 500, fontSize: "0.7rem",
                      bgcolor: darkMode ? "#333" : "#f3e5f5",
                      color: darkMode ? "#ce93d8" : "#7b1fa2",
                      border: darkMode ? "1px solid #9c27b0" : "1px solid #ce93d8",
                    }}
                  />
                ))}
              </Box>

              {/* Action buttons */}
              <Box sx={{ display: "flex", gap: 1.5 }}>
                <Button
                  component={Link}
                  to={project.route}
                  size="small"
                  variant="outlined"
                  sx={{ textTransform: "none", fontWeight: 600 }}
                >
                  View Details →
                </Button>
                {project.github && (
                  <Button
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="small"
                    startIcon={<GitHubIcon />}
                    sx={{ textTransform: "none", fontWeight: 600 }}
                  >
                    GitHub
                  </Button>
                )}
              </Box>
            </Paper>
          );})}
        </Box>

        {visibleProjects.length === 0 && (
          <Paper elevation={0} sx={{ p: 4, mt: 3, textAlign: "center", borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
              No matching projects
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try a broader search term or select another capability filter.
            </Typography>
          </Paper>
        )}

        {/* Coming soon placeholder for future projects */}
        {personalProjects.length < 10 && (
          <Box sx={{ textAlign: "center", mt: 6, color: darkMode ? "#666" : "#aaa" }}>
            <Typography variant="body2" sx={{ fontStyle: "italic" }}>
              More projects coming soon — supervised ML, NLP, deep learning, time series, and more.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
