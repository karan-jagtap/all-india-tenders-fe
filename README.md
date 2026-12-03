# 🇮🇳 All India Tenders — Frontend (`all-india-tenders-fe`)

[![React](https://img.shields.io/badge/React-18.2+-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2+-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4+-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Vite-5.1+-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Netlify](https://img.shields.io/badge/Deploy-Netlify-00C7B7?style=flat-square&logo=netlify&logoColor=white)](https://www.netlify.com)

React + Vite + TypeScript web application for **All India Tenders (AIT)** — National Public Procurement Intelligence Platform.

> **Backend Repository:** [`all-india-tenders-be`](https://github.com/karan-jagtap/all-india-tenders-be)

---

## ✨ Features

- **Statutory Portals Directory:** 28+ Central and State government procurement portals across India.
- **Live In-Progress Tenders:** Multi-faceted slide-over drawer filters, PQC eligibility checks, GFR Rule 170 / MSME exemptions, interactive Whole Tender Document (SBD / RFP) viewer, and 1-click PDF downloads.
- **10-Year Awarded Bids Archive:** Historical awarded dossiers with winning quotes, 3-cover breakdowns, and LOA details.
- **Registered Contractors Directory:** Verified contractor profiles with audited financial metrics and contract portfolios.
- **Clerk Authentication & Sync Activity:** User profile menu, per-user sync quota & activity history, and feedback desk.
- **Automatic Static Fallback:** Falls back cleanly to static catalogs in `public/data/` when deployed standalone on Netlify without a live backend.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+** (Node 20 recommended) and **npm**
- *(Optional)* Running instance of [`all-india-tenders-be`](https://github.com/karan-jagtap/all-india-tenders-be) on `http://localhost:8000`

### 1. Configure Environment
```bash
cp .env.example .env.local
# Add your VITE_CLERK_PUBLISHABLE_KEY (and optional VITE_API_URL for non-proxied deployments)
```

### 2. Install & Run
```bash
npm install
npm run dev
# or use the startup helper:
./start.sh
```
The app runs at `http://localhost:3000`. In local development, Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8000` (see `vite.config.ts`).

### 3. Typecheck & Production Build
```bash
npm run check      # tsc --noEmit
npm run build      # tsc && vite build -> dist/
npm run preview    # preview dist/ locally
```

---

## 🌐 Netlify Deployment

Configured via `netlify.toml` and `.github/workflows/netlify.yml` (triggers on push to the `netlify` branch):
```bash
npm run deploy:netlify
```

---

## 📁 Project Structure

```
all-india-tenders-fe/
├── .agents/skills/        # General FE & Netlify agent skills
├── .github/workflows/     # Netlify deployment GitHub Action
├── public/
│   ├── data/              # Static JSON fallback catalogs
│   └── docs/              # Database & architecture diagrams
├── src/
│   ├── components/        # HomeScreen, CurrentTenders, AcceptedTenders, RegisteredBidders, auth, common
│   ├── constants/         # Centralized filters, pagination, sort options, portals
│   ├── context/           # AuthContext, ThemeContext
│   ├── i18n/              # Centralized translations (en.json)
│   ├── services/          # API client (api.ts), preBidPrediction, deepDocumentRAG
│   ├── types/             # Centralized TypeScript enums & interfaces
│   └── utils/             # Formatters, badges, search, syncTime
├── netlify.toml
├── package.json
├── start.sh
└── vite.config.ts
```
