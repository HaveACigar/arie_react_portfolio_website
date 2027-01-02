import "./topbar.scss";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import GitHubIcon from "@mui/icons-material/GitHub";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import AnalyticsOutlinedIcon from "@mui/icons-material/AnalyticsOutlined";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import { useState, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ThemeContext } from "../../context";
import {
    getPortfolioFocusFromPath,
    PORTFOLIO_FOCUSES,
    setStoredPortfolioFocus,
} from "../../portfolioFocus";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";

// Navigation links shown in the hamburger menu
const NAV_LINKS = [
    { label: "Home", to: "/", anchor: null },
    { label: "Featured Project", to: "/personal-projects/rag-ops-platform", anchor: null },
    { label: "AI Assistant", to: "/assistant", anchor: null },
    { label: "About Me", to: "/aboutme", anchor: null },
    { label: "Skills", to: "/", anchor: "#skills" },
    { label: "Experience", to: "/", anchor: "#experience" },
    { label: "Education", to: "/", anchor: "#education" },
    { label: "Projects", to: "/", anchor: "#projects" },
    { label: "Data Science", to: "/data-science", anchor: null },
    { label: "Software Engineering", to: "/software-engineering", anchor: null },
    { label: "Personal Projects", to: "/personal-projects", anchor: null },
    { label: "Fitness Log", to: "/fitness-log", anchor: null },
    { label: "Portfolio & Works", to: "/portfolio", anchor: null },
    { label: "Contact", to: "/contact", anchor: null },
];

export default function Topbar() {
    const theme = useContext(ThemeContext);
    const darkMode = theme.state.darkMode;
    const location = useLocation();
    const navigate = useNavigate();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const activeFocus = getPortfolioFocusFromPath(location.pathname);
    const activePath = activeFocus
        ? PORTFOLIO_FOCUSES[activeFocus].path
        : PORTFOLIO_FOCUSES.software.path;
    const navLinks = NAV_LINKS.map((link) => {
        if (link.label === "Home") {
            return { ...link, to: activePath };
        }
        if (link.label === "Featured Project") {
            return {
                ...link,
                to: activeFocus === "data"
                    ? "/personal-projects/snowflake-finance-ai-command-center"
                    : "/personal-projects/connected-infotainment-bridge",
            };
        }
        if (link.anchor) {
            return { ...link, to: `${activePath}${link.anchor}` };
        }
        return link;
    });

    const handleClick = () => {
        theme.dispatch({ type: "TOGGLE" });
    };

    const handleNavClick = (link) => {
        setDrawerOpen(false);
        // Scroll directly when the target section is already in the active view.
        if (link.anchor && location.pathname === activePath) {
            setTimeout(() => {
                const el = document.querySelector(link.anchor);
                if (el) el.scrollIntoView({ behavior: "smooth" });
            }, 100);
        }
    };

    const switchFocus = (focus) => {
        setStoredPortfolioFocus(focus);
        navigate(PORTFOLIO_FOCUSES[focus].path);
    };

    return (
        <Box className="topbar"
            sx={{
                width: '100%',
                bgcolor: darkMode ? 'rgba(12, 20, 36, 0.74)' : 'rgba(255, 255, 255, 0.72)',
                color: darkMode ? 'grey.100' : 'grey.900',
                borderBottom: darkMode ? '1px solid rgba(148, 163, 184, 0.24)' : '1px solid rgba(148, 163, 184, 0.28)',
                backdropFilter: 'blur(14px) saturate(145%)',
                boxShadow: darkMode ? '0 10px 24px rgba(2, 6, 23, 0.45)' : '0 10px 24px rgba(15, 23, 42, 0.1)',
                position: 'fixed',
                zIndex: 1300,
            }}>
            <Box className="wrapper" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: { xs: 1.2, md: 3 }, py: 1.1 }}>

                {/* Hamburger menu button */}
                <IconButton
                    onClick={() => setDrawerOpen(true)}
                    size="small"
                    sx={{
                        flexShrink: 0,
                        color: darkMode ? 'grey.100' : 'grey.900',
                        bgcolor: darkMode ? 'rgba(148, 163, 184, 0.13)' : 'rgba(15, 23, 42, 0.06)',
                        border: darkMode ? '1px solid rgba(148, 163, 184, 0.22)' : '1px solid rgba(15, 23, 42, 0.08)',
                        '&:hover': {
                            bgcolor: darkMode ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.12)',
                        },
                    }}
                    aria-label="Open navigation menu"
                >
                    <MenuIcon />
                </IconButton>

                {/* Center content */}
                <Stack
                    direction="row"
                    spacing={{ xs: 1, md: 1.5 }}
                    alignItems="center"
                    sx={{
                        flex: 1,
                        justifyContent: 'center',
                        borderRadius: 999,
                        px: { xs: 0.8, md: 1.2 },
                        py: 0.45,
                        mx: 1,
                        bgcolor: darkMode ? 'rgba(30, 41, 59, 0.45)' : 'rgba(248, 250, 252, 0.74)',
                        border: darkMode ? '1px solid rgba(148, 163, 184, 0.16)' : '1px solid rgba(148, 163, 184, 0.24)',
                    }}
                >
                    <Box
                        role="group"
                        aria-label="Switch portfolio focus"
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                            p: 0.5,
                            borderRadius: 999,
                            bgcolor: "#07111f",
                            border: "1px solid rgba(148, 163, 184, 0.42)",
                            boxShadow: "0 7px 20px rgba(2, 8, 23, 0.26)",
                        }}
                    >
                        <Button
                            onClick={() => switchFocus("data")}
                            aria-pressed={activeFocus === "data"}
                            startIcon={<AnalyticsOutlinedIcon sx={{ display: { xs: "none", sm: "block" } }} />}
                            size="small"
                            sx={{
                                minWidth: 0,
                                px: { xs: 1.05, sm: 1.6 },
                                py: 0.75,
                                color: activeFocus === "data" ? "#06101f" : "#e2e8f0",
                                bgcolor: activeFocus === "data" ? "#60a5fa" : "transparent",
                                border: "1px solid transparent",
                                "&:hover": {
                                    bgcolor: activeFocus === "data" ? "#60a5fa" : "rgba(96, 165, 250, 0.13)",
                                    borderColor: "rgba(96, 165, 250, 0.35)",
                                },
                            }}
                        >
                            <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                                Data & Analytics
                            </Box>
                            <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>
                                Data
                            </Box>
                        </Button>
                        <Button
                            onClick={() => switchFocus("software")}
                            aria-pressed={activeFocus === "software"}
                            startIcon={<CodeRoundedIcon sx={{ display: { xs: "none", sm: "block" } }} />}
                            size="small"
                            sx={{
                                minWidth: 0,
                                px: { xs: 1.05, sm: 1.6 },
                                py: 0.75,
                                color: activeFocus === "software" ? "#06130b" : "#e2e8f0",
                                bgcolor: activeFocus === "software" ? "#4ade80" : "transparent",
                                border: "1px solid transparent",
                                "&:hover": {
                                    bgcolor: activeFocus === "software" ? "#4ade80" : "rgba(74, 222, 128, 0.13)",
                                    borderColor: "rgba(74, 222, 128, 0.35)",
                                },
                            }}
                        >
                            <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                                Software
                            </Box>
                            <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>
                                SWE
                            </Box>
                        </Button>
                    </Box>
                    <Stack direction="row" spacing={0} alignItems="center" sx={{ display: { xs: 'none', md: 'flex' } }}>
                        <Tooltip title="LinkedIn" arrow>
                            <IconButton href="https://www.linkedin.com/in/arie-dekraker/" target="_blank" rel="noopener" size="small" sx={{ '&:hover': { transform: 'translateY(-1px)' } }}>
                                <LinkedInIcon aria-label="LinkedIn" sx={{ color: "#0a66c2", fontSize: 25 }} />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="GitHub" arrow>
                            <IconButton href="https://github.com/HaveACigar" target="_blank" rel="noopener" size="small" sx={{ '&:hover': { transform: 'translateY(-1px)' } }}>
                                <GitHubIcon aria-label="GitHub" sx={{ color: darkMode ? "#f8fafc" : "#111827", fontSize: 25 }} />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Stack>

                {/* Dark mode toggle */}
                <IconButton
                    onClick={handleClick}
                    size="small"
                    sx={{
                        bgcolor: darkMode ? 'rgba(30, 41, 59, 0.84)' : 'rgba(241, 245, 249, 0.9)',
                        border: darkMode ? '1px solid rgba(148, 163, 184, 0.28)' : '1px solid rgba(148, 163, 184, 0.34)',
                        flexShrink: 0,
                        '&:hover': {
                            bgcolor: darkMode ? 'rgba(51, 65, 85, 0.9)' : 'rgba(226, 232, 240, 0.92)',
                        },
                    }}
                >
                    {darkMode
                        ? <LightModeOutlinedIcon
                            aria-label="Switch to light mode"
                            sx={{ color: "#fffaf0" }}
                        />
                        : <DarkModeOutlinedIcon aria-label="Switch to dark mode" />}
                </IconButton>
            </Box>

            {/* Navigation drawer */}
            <Drawer
                anchor="left"
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                PaperProps={{
                    sx: {
                        width: 260,
                        bgcolor: darkMode ? "rgba(15, 23, 42, 0.92)" : "rgba(255, 255, 255, 0.95)",
                        color: darkMode ? "#f5f5f5" : "#222",
                        backdropFilter: "blur(14px)",
                        borderRight: darkMode ? "1px solid rgba(148, 163, 184, 0.24)" : "1px solid rgba(148, 163, 184, 0.22)",
                    },
                }}
            >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", px: 2, py: 1.5 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        Navigate
                    </Typography>
                    <IconButton onClick={() => setDrawerOpen(false)} size="small">
                        <CloseIcon sx={{ color: darkMode ? "#f5f5f5" : "#222" }} />
                    </IconButton>
                </Box>
                <Divider sx={{ borderColor: darkMode ? "#333" : "#e0e0e0" }} />
                <List>
                    {navLinks.map((link) => (
                        <ListItemButton
                            key={link.label}
                            component={Link}
                            to={link.to}
                            onClick={() => handleNavClick(link)}
                            sx={{
                                "&:hover": {
                                    bgcolor: darkMode ? "#333" : "#e3f2fd",
                                },
                            }}
                        >
                            <ListItemText
                                primary={link.label}
                                primaryTypographyProps={{
                                    fontWeight: 600,
                                    fontSize: "0.95rem",
                                }}
                            />
                        </ListItemButton>
                    ))}
                </List>
            </Drawer>
        </Box>
    );
}
