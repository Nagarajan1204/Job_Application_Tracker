# Job Application Tracker

A responsive **Job Application Tracker** built with **React.js**, **Vite**, **React Router**, **Chart.js**, and browser **`localStorage`**. Designed for students, fresh graduates, and job seekers to organize job applications, interviews, follow-up reminders, and analytics without requiring a backend.

## Features

- **Dashboard Overview (`/`)**: Live summary cards (Total Applications, Applied, Interviews with de-duplicated counting, Selected / Offers, Rejected), status & monthly activity charts, recent applications, upcoming interviews, and pending/overdue reminders.
- **Application Management (`/applications`, `/applications/new`, `/applications/:id/edit`)**: Full CRUD with required field and URL/email validation, company details, resume version tracking, quick status updates, chronological application timeline, and cascading deletion confirmation.
- **Search, Filter & Sort**: Case-insensitive search across company, role, location, and notes combined with status, job type, company, location, date range, month/year filters, and date sorting.
- **Interview Tracker, Reminders & Calendar (`/interviews`)**: Schedule and manage interview rounds, track pending/overdue follow-up reminders in-app, and inspect upcoming/completed events in a monthly calendar grid.
- **Reports & Analytics (`/reports`)**: Interactive Doughnut and Bar charts (`chart.js` + `react-chartjs-2`) for status distribution, job types, monthly submission activity, and company breakdowns, with All Time or Monthly scope.
- **CSV Export**: Export all or filtered applications, interviews, and reminders with RFC 4180 escaping.
- **Dark Mode & Settings (`/settings`)**: Persistent light/dark theme (`job-tracker-theme`), display preferences (`job-tracker-preferences`), CSV backups, and Clear All Data with confirmation.

## `localStorage` Keys

- `job-tracker-applications`
- `job-tracker-interviews`
- `job-tracker-reminders`
- `job-tracker-theme`
- `job-tracker-preferences`

## Setup & Run

```bash
npm install
npm run dev
```

*(On Windows PowerShell if script execution policy blocks `npm.ps1`, run `npm.cmd install` and `npm.cmd run dev`.)*

## Production Build & Deployment

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` folder to any static host (Vercel, Netlify, GitHub Pages, Cloudflare Pages) with SPA fallback routing to `index.html`.
