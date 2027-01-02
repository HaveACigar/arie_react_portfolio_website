export const PORTFOLIO_FOCUS_KEY = "arie-portfolio-focus";

export const PORTFOLIO_FOCUSES = {
  software: {
    path: "/software-engineering",
    label: "Software Engineering",
  },
  data: {
    path: "/data-science",
    label: "Data Analytics & Data Science",
  },
};

export function getStoredPortfolioFocus() {
  try {
    const focus = window.localStorage.getItem(PORTFOLIO_FOCUS_KEY);
    return Object.hasOwn(PORTFOLIO_FOCUSES, focus) ? focus : null;
  } catch {
    return null;
  }
}

export function setStoredPortfolioFocus(focus) {
  if (!Object.hasOwn(PORTFOLIO_FOCUSES, focus)) {
    return;
  }

  try {
    window.localStorage.setItem(PORTFOLIO_FOCUS_KEY, focus);
  } catch {
    // The selected route still works when browser storage is unavailable.
  }
}

export function getPortfolioFocusFromPath(pathname) {
  if (pathname === PORTFOLIO_FOCUSES.software.path) {
    return "software";
  }
  if (pathname === PORTFOLIO_FOCUSES.data.path) {
    return "data";
  }
  return getStoredPortfolioFocus();
}

export function isProjectInFocus(project, focus) {
  if (!focus) {
    return true;
  }

  if (focus === "software") {
    return project.category === "software-engineering" || project.category === "both";
  }

  return project.category === "data-science" || project.category === "both";
}
