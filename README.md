# Sales Forecast Engine

React-based sales forecasting dashboard with weather integration, built for Agrafresh BVBA.

## Quick Start

This is a single-file React artifact (`.jsx`) designed to run in:
- **Claude.ai** artifacts (just upload as .jsx)
- **Any React environment** with recharts and papaparse

## Project Files

| File | Description |
|------|-------------|
| `sales-forecast.jsx` | Complete source code (666 lines, single-file React component) |
| `SPEC.md` | Full specification — use as prompt for AI agents to rebuild/modify |
| `package.json` | Dependencies (for local dev) |

## Dependencies

- `react` / `react-dom`
- `recharts` — charting library
- `papaparse` — CSV parser

## For AI Agent Development

To have an AI agent work on this project, provide `SPEC.md` as context. It contains:
- Complete feature specification
- Forecast model logic (damped trend + seasonal + weather)
- All tab descriptions
- Data processing rules
- Defensive coding patterns
- Component API

## Features

- CSV upload with auto-column detection (Dutch/English)
- Damped trend + seasonal + weather forecast model
- Revenue forecast linked to quantity × avg price per CE
- Article-level forecasting (weekly + daily with day-of-week filter)
- Embedded Belgian weather data (167 weeks historical)
- Weather correlation analysis (temp + rainfall)
- Dark theme dashboard
