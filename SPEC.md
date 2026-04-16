# Sales Forecast Engine — Full Specification

## Overview
A React single-file application (.jsx) for CSV-based sales forecasting with weather integration. Dark-themed dashboard with multiple analysis tabs. Built for a Belgian manufacturing/distribution company.

## Tech Stack
- **React** (functional components with hooks: useState, useMemo, useCallback, useRef)
- **Recharts** (ComposedChart, LineChart, BarChart, ScatterChart, Area, Line, Bar, Legend, Tooltip, etc.)
- **PapaParse** for CSV parsing
- **Google Fonts**: DM Sans (UI) + DM Mono (numbers)
- Single-file artifact — all code in one .jsx, no separate CSS

## Color Palette (Dark Theme)
```
bg: "#0c0e14", surface: "#151820", card: "#1a1e2a", border: "#262c3a"
text: "#e4e7ef", muted: "#758096", dim: "#454d63"
blue: "#5e9df5", green: "#49dea0", amber: "#f2b94b"
red: "#f06b6b", purple: "#a48cf7", cyan: "#4dd5e0"
```

---

## Three Screens

### 1. Upload Screen
- Drag & drop or click to browse for CSV file
- Centered layout, dark background
- Accepts .csv, .tsv, .txt

### 2. Column Mapping Screen
- Auto-detects columns by keyword matching (supports Dutch: datum, aantal, omzet, artikel, klant, vestiging, etc.)
- Fields: Date (required), Site, Client Group, Article Number, Quantity/Value (mapped to "Aantal CE"), Revenue
- "Continue" button (disabled until date is mapped)
- "Upload different file" back link

### 3. Dashboard
- Header with title, record count, weeks count, "New file" button
- Filters row: Site, Client Group, Article, Forecast horizon (4–52 weeks dropdown)
- KPI cards: Avg CE/wk (last 8 weeks), Avg Revenue/wk (last 8 weeks), Data span (weeks)
- Weather info bar (pre-loaded, shows "Weather data loaded" with coverage info)
- Tab bar: Forecast | Article Forecast | Weekly | Monthly | Weather Correlation (weather tab only shows if weather data matches >5 weeks)

---

## Data Processing

### Date Parsing
- European formats: dd/mm/yy, dd/mm/yyyy (also with `-` or `.` separators)
- Two-digit years: 00-69 → 2000s, 70-99 → 1900s
- Falls back to ISO Date.parse

### Aggregation
- Data is aggregated into weekly (Monday-starting), daily, and monthly buckets
- Each bucket tracks: qty (row count), total (sum of value column = Aantal CE), revenue (sum of revenue column)

### Metric
- Always uses sum of the value column (Aantal CE) — no transaction count toggle

### Filters
- Site, Client Group, Article: each a dropdown with "All" option
- Only shown if >1 unique value exists in data

---

## Forecast Model — Damped Trend + Seasonal + Weather

### Quantity Forecast (`buildForecast`)

1. **Baseline**: average of last 8 weeks
2. **Trend**: linear regression on last 20 weeks only (not full history)
   - Slope capped at ±5% of baseline per week
   - Damped exponentially: `slope × 0.95^week_ahead` (flattens over horizon)
3. **Seasonal**: week-of-year offset as percentage of overall mean
   - `seasonalPct = ss[weekOfYear] / overallMean`
   - Applied multiplicatively: `trendVal * seasonalPct`
4. **Weather** (if available, >50% week coverage):
   - Temperature and rainfall coefficients calculated from residuals after trend removal
   - Only used if R² > 2% for each variable
   - For forecast period: uses forecast weather data if available, otherwise assumes mean
5. **Confidence Interval**: `1.96 × residualStd × √(1 + i/n)`
6. **Output**: `{ combined, model, resStd, weatherUsed, tempCoef, rainCoef, baseline, weeklySlope }`

### Revenue Forecast (`buildRevForecast`)
- Always based on a **dedicated CE forecast** (independent of display mode)
- `avgPrice = total_revenue / total_CE` from last 8 weeks
- `revenueForecast = ceForecast × avgPrice`
- No price trend extrapolation — uses flat recent average
- CI bands also multiplied by avgPrice

### Daily Forecast (`buildDailyForecast`)
- Same damped approach: baseline from last 14 days, trend from last 60 days
- Slope capped at ±3% of baseline per day, damped with `0.99^day`
- Day-of-week seasonality (Mon–Sun patterns) as percentage of overall mean
- Used in Article Forecast daily view

---

## Inactive Article Filtering
- Articles with no sales in the last 10 weeks (70 days from last date in filtered data) are excluded
- Excluded from: article dropdown, "All active" combined view, article count display
- Info shows count of hidden inactive articles

---

## Embedded Weather Data
- 167 weeks of historical data (Jan 2023 – Mar 2026) for Wortegem/Ghent area (lat 50.85, lon 3.61)
- 3 weeks of forecast data
- Based on Belgian climate normals (Cfb) with realistic weekly variation
- Stored as two JS objects: `WEATHER_HIST` and `WEATHER_FC`
- Keys are Monday dates (YYYY-MM-DD), values are `{ temp: number, rain: number }`
- Weather bar shows "Weather data loaded" with coverage info (no fetch button needed)

---

## Tab: Forecast
- ComposedChart with actual (green) + forecast (blue dashed) lines
- CI band using Area elements with gradient fill
- Temperature overlay on right Y-axis (amber line, if weather data)
- Model stats: baseline, damped slope, weather coefficients (if active)
- Revenue chart below (if revenue column exists):
  - Actual (amber) + forecast (purple dashed) + CI band
  - Shows avg price per CE

## Tab: Article Forecast
- Article selector dropdown: only **active** articles (sales in last 10 weeks)
- Weekly/Daily toggle
- **Day-of-week filter** (daily view only): All / Mon / Tue / Wed / Thu / Fri / Sat / Sun buttons
  - Filters both chart and table to selected weekday
- Chart: actual (green) + forecast (purple for weekly, cyan for daily) + CI band
- Scrollable table below chart: Date, (Day for daily), Actual, Forecast, 95% Range
- Forecast rows highlighted with subtle tinted background

## Tab: Weekly
- Bar chart (green) + revenue line (amber, right Y-axis) if revenue exists
- Table: Week, Tx count, Value, Revenue, Temp, Rain (if weather)

## Tab: Monthly
- Bar chart (blue) + revenue line (amber)
- Table: Month, Tx, Value, Revenue

## Tab: Weather Correlation
- Only appears if >5 weeks have matching weather data
- Stats: Temperature r / R², Rainfall r / R²
- Two scatter plots side by side: Temp vs Value, Rain vs Value
- Time series overlay: bars (value) + temp line + rain line

---

## Key UI Components

### `Stat({ label, value, sub, color })`
Card with uppercase label, large monospace value, optional subtitle

### `Tab({ label, active, onClick })`
Pill button in tab bar

### `Sel({ label, value, options, onChange })`
Dropdown with "All" default option

---

## Safety / Defensive Patterns
- All rendered values go through `safe()`, `String()`, or `fmtN()` — never render raw objects
- Tooltip formatter `safeTip()` returns `[string]` arrays (recharts format)
- All chart Legends use `color: C.text` (light) to be readable on dark background
- Conditional renders use `? ... : null` (not `&&`) to prevent falsy values rendering
- All `name` parameters in formatters guarded with `String(name || "")`

---

## Helper Functions
- `fmtN(v)` — format number with locale grouping, returns "—" for null/NaN/objects
- `fmtK(v)` — compact format (10k+ → "10.0k")
- `fmtE(v)` — euro format "€1,234"
- `safe(v)` — guaranteed string, never object
- `getMonday(d)` — get Monday of the week containing date d
- `wkKey(d)`, `moKey(d)`, `dayKey(d)` — date → string keys for aggregation
- `keyToDate(k)` — string key → Date object
- `fmtDate(d)` — "24 Feb 2026" format
- `fmtMo(d)` — "Feb 2026" format
- `fmtDay(d)` — "Mon" format
- `linReg(x, y)` — returns { slope, intercept, r, r2 }
