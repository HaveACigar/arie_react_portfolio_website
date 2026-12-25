# Arie DeKraker — Portfolio Website

A modern, responsive portfolio site built with React showcasing my professional experience, technical skills, and data science & software engineering projects.

**Live:** [https://www.arieswebsite.com](https://www.arieswebsite.com)

## Repository Knowledge Base

For future code or integration work, start with
[PROJECT_KNOWLEDGE.md](PROJECT_KNOWLEDGE.md). It records the architecture,
environment-variable contract, external connections, deployment invariants,
and focused verification commands so contributors do not need to rescan the
entire repository. Copy [.env.example](.env.example) to `.env` for local builds.

## Features

- **Interactive Home Page** — Hero section with typing animation, stat highlights, and call-to-action buttons
- **Skills & Technologies** — Categorized skill grid covering Programming, AI/ML, Cloud, Databases, and Data Visualization
- **Work Experience** — Timeline of roles at Ford Motor Company with key contributions and tech stacks
- **Projects** — Portfolio of data science and engineering projects with live links and status badges
- **Education** — Degree details with relevant coursework
- **Specialty Pages** — Dedicated pages for [Data Science & Analysis](/data-science) and [Backend Software Engineering](/software-engineering), each with filtered experience, skills, and projects
- **Contact Form** — EmailJS-powered contact form with reCAPTCHA
- **Dark Mode** — Toggle between light and dark themes
- **Mobile Responsive** — Fully responsive across all screen sizes

## Tech Stack

- **Framework:** React 18 with React Router 6
- **UI:** Material UI (MUI) 7, SCSS
- **Client Services:** EmailJS, Firebase Authentication and Analytics
- **Connected Services:** ArieAI Cloud Run API and hosted project demos
- **Hosting:** Google Cloud App Engine
- **Animations:** ityped for typing effects

## Getting Started

### Prerequisites

- Node.js 24.12+
- A `.env` file with Firebase configuration (see [GCP_DEPLOY.md](GCP_DEPLOY.md))

### Install & Run Locally

```bash
npm install
npm start
```

Opens [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build:site
```

Creates an optimized production build in the `build/` folder.

## Resume Sync (Manual Only)

The resume source `resume/Arie_Resume_general.md` can be updated from `src/data.js` when you explicitly run the sync command.

The website download button serves `public/Arie_Resume.pdf` (fixed canonical file) so resume-generation tooling does not change the file your visitors download.

### Manual sync

```bash
npm run sync:resume
```

What it does:
- scores and selects top technical projects from `personalProjects` in `src/data.js`
- rewrites the `## PROJECTS` section in `resume/Arie_Resume_general.md`
- regenerates `public/Arie_Resume_general.pdf` (if `pandoc` is available)

## Deployment

See [GCP_DEPLOY.md](GCP_DEPLOY.md) for full deployment instructions to Google Cloud App Engine.

## Project Structure

```
src/
├── App.jsx                  # Routes and layout
├── data.js                  # Centralized content data
├── context.js               # Theme context (dark mode)
├── components/
│   ├── intro/               # Hero section
│   ├── aboutme/             # About Me section
│   ├── skills/              # Skills grid
│   ├── experience/          # Work experience timeline
│   ├── education/           # Education cards
│   ├── projects/            # Project portfolio grid
│   ├── specialty/           # Data Science & Engineering pages
│   ├── contact/             # Contact form (Firebase)
│   ├── topbar/              # Navigation bar
│   ├── menu/                # Slide-out menu
│   ├── footer/              # Site footer
│   └── mastersprojects/     # Master's program projects
```
