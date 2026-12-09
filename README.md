# AgroControl — Agri-Foresight Platform

Modern agricultural operations dashboard and AI-powered crop yield prediction platform.

## Features
- **Overview Dashboard**: Cultivated area, crop health, yield forecast trends, and live field weather telemetry.
- **Operations & Task Board**: Kanban-style task management (`Planned`, `In Progress`, `Completed`, `Overdue`) with priorities and field assignments.
- **Fields & Plots**: Live soil telemetry (moisture, pH, N-P-K levels) and crop growth stages.
- **AI Yield Predictor**: Pretrained Random Forest model (`ml-random-forest`) for instant crop yield forecasting.
- **REST API Backend**: Node.js HTTP API on `http://localhost:3001/api` with JSON persistence (`server/data.json`).

## Getting Started

```bash
npm install
npm run server
npm run dev
```
