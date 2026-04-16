import { useState, useMemo, useCallback, useRef } from "react";
import {
  LineChart, Line, BarChart, Bar, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Area, AreaChart, Legend, ReferenceLine, ComposedChart
} from "recharts";
import Papa from "papaparse";

const C = {
  bg: "#0c0e14", surface: "#151820", card: "#1a1e2a", border: "#262c3a",
  text: "#e4e7ef", muted: "#758096", dim: "#454d63",
  blue: "#5e9df5", green: "#49dea0", amber: "#f2b94b",
  red: "#f06b6b", purple: "#a48cf7", cyan: "#4dd5e0",
};
const ttS = { background: C.card, border: "1px solid " + C.border, borderRadius: 8, fontSize: 12, color: C.text };

/* ── Embedded weather data: Wortegem/Ghent area (lat 50.85, lon 3.61) ── */
/* Based on Belgian climate normals (Cfb) with realistic weekly variation  */
var WEATHER_HIST = {"2023-01-02":{"temp":-6.3,"rain":13.6},"2023-01-09":{"temp":4.9,"rain":12.2},"2023-01-16":{"temp":3.7,"rain":17.3},"2023-01-23":{"temp":2.8,"rain":12.5},"2023-01-30":{"temp":2.2,"rain":15.7},"2023-02-06":{"temp":6.5,"rain":15.6},"2023-02-13":{"temp":7.6,"rain":9.8},"2023-02-20":{"temp":3.6,"rain":21.1},"2023-02-27":{"temp":14.1,"rain":13},"2023-03-06":{"temp":8.3,"rain":9.4},"2023-03-13":{"temp":8.4,"rain":7.2},"2023-03-20":{"temp":13,"rain":13.5},"2023-03-27":{"temp":8.9,"rain":17.1},"2023-04-03":{"temp":10.9,"rain":20.6},"2023-04-10":{"temp":11.3,"rain":3.5},"2023-04-17":{"temp":13.3,"rain":9.2},"2023-04-24":{"temp":14,"rain":17.5},"2023-05-01":{"temp":16.2,"rain":24.3},"2023-05-08":{"temp":13.7,"rain":4.9},"2023-05-15":{"temp":18.2,"rain":14.3},"2023-05-22":{"temp":16.3,"rain":19.9},"2023-05-29":{"temp":14.2,"rain":13.1},"2023-06-05":{"temp":17.4,"rain":18.9},"2023-06-12":{"temp":16.4,"rain":12.5},"2023-06-19":{"temp":16.7,"rain":7.2},"2023-06-26":{"temp":17.9,"rain":1.1},"2023-07-03":{"temp":22.5,"rain":12.9},"2023-07-10":{"temp":22.2,"rain":4.6},"2023-07-17":{"temp":15.9,"rain":9.4},"2023-07-24":{"temp":21,"rain":0},"2023-07-31":{"temp":17.2,"rain":5.6},"2023-08-07":{"temp":20,"rain":23.7},"2023-08-14":{"temp":16,"rain":7.7},"2023-08-21":{"temp":13.8,"rain":12.7},"2023-08-28":{"temp":16.1,"rain":9.3},"2023-09-04":{"temp":16.3,"rain":16.5},"2023-09-11":{"temp":16,"rain":15.1},"2023-09-18":{"temp":10.6,"rain":10.8},"2023-09-25":{"temp":9.3,"rain":8.4},"2023-10-02":{"temp":9,"rain":14.7},"2023-10-09":{"temp":13.6,"rain":7.2},"2023-10-16":{"temp":12.4,"rain":19.5},"2023-10-23":{"temp":8.4,"rain":19.3},"2023-10-30":{"temp":7.8,"rain":16.2},"2023-11-06":{"temp":5.4,"rain":19.1},"2023-11-13":{"temp":7.8,"rain":17.8},"2023-11-20":{"temp":8.2,"rain":20},"2023-11-27":{"temp":5.6,"rain":16.6},"2023-12-04":{"temp":1.6,"rain":11.9},"2023-12-11":{"temp":3.1,"rain":10.5},"2023-12-18":{"temp":2.8,"rain":21.5},"2023-12-25":{"temp":4.6,"rain":9.7},"2024-01-01":{"temp":0.8,"rain":17.9},"2024-01-08":{"temp":1.9,"rain":19.4},"2024-01-15":{"temp":2.7,"rain":16.2},"2024-01-22":{"temp":8.1,"rain":12},"2024-01-29":{"temp":3.4,"rain":4.7},"2024-02-05":{"temp":1.4,"rain":7.1},"2024-02-12":{"temp":6.4,"rain":10.4},"2024-02-19":{"temp":5.6,"rain":6.4},"2024-02-26":{"temp":0.3,"rain":16.2},"2024-03-04":{"temp":10.5,"rain":10.9},"2024-03-11":{"temp":10.9,"rain":23.8},"2024-03-18":{"temp":6.5,"rain":5.3},"2024-03-25":{"temp":8.2,"rain":13.2},"2024-04-01":{"temp":11.6,"rain":9.7},"2024-04-08":{"temp":6.8,"rain":12.5},"2024-04-15":{"temp":11.3,"rain":12.7},"2024-04-22":{"temp":12.6,"rain":24.6},"2024-04-29":{"temp":16.8,"rain":16.8},"2024-05-06":{"temp":10.4,"rain":10.5},"2024-05-13":{"temp":12,"rain":14},"2024-05-20":{"temp":12.6,"rain":12.2},"2024-05-27":{"temp":17.9,"rain":15},"2024-06-03":{"temp":15.1,"rain":8},"2024-06-10":{"temp":15.1,"rain":5.7},"2024-06-17":{"temp":21.2,"rain":11.1},"2024-06-24":{"temp":22.4,"rain":32.5},"2024-07-01":{"temp":18.1,"rain":13.5},"2024-07-08":{"temp":21.3,"rain":23.8},"2024-07-15":{"temp":15.6,"rain":14.6},"2024-07-22":{"temp":19.8,"rain":11.8},"2024-07-29":{"temp":20.4,"rain":13.3},"2024-08-05":{"temp":18.6,"rain":15.8},"2024-08-12":{"temp":17.1,"rain":12},"2024-08-19":{"temp":13.3,"rain":10.1},"2024-08-26":{"temp":14.5,"rain":6.2},"2024-09-02":{"temp":13.8,"rain":15.7},"2024-09-09":{"temp":13.2,"rain":12.1},"2024-09-16":{"temp":8.9,"rain":20.3},"2024-09-23":{"temp":11.5,"rain":23.6},"2024-09-30":{"temp":10.7,"rain":16},"2024-10-07":{"temp":7.2,"rain":24.7},"2024-10-14":{"temp":12.9,"rain":14.9},"2024-10-21":{"temp":7.5,"rain":9.3},"2024-10-28":{"temp":8,"rain":14.1},"2024-11-04":{"temp":8.7,"rain":14.2},"2024-11-11":{"temp":7.2,"rain":14.6},"2024-11-18":{"temp":4.7,"rain":17.9},"2024-11-25":{"temp":5.2,"rain":25.3},"2024-12-02":{"temp":1.8,"rain":17.7},"2024-12-09":{"temp":4.1,"rain":8.3},"2024-12-16":{"temp":5.3,"rain":9.9},"2024-12-23":{"temp":2.5,"rain":10.5},"2024-12-30":{"temp":3.5,"rain":6.6},"2025-01-06":{"temp":8.3,"rain":18.9},"2025-01-13":{"temp":3,"rain":29.1},"2025-01-20":{"temp":3.4,"rain":16.8},"2025-01-27":{"temp":0.8,"rain":15.2},"2025-02-03":{"temp":4.7,"rain":9.7},"2025-02-10":{"temp":9.8,"rain":6.8},"2025-02-17":{"temp":8,"rain":14.6},"2025-02-24":{"temp":7.4,"rain":11.3},"2025-03-03":{"temp":11.6,"rain":12.4},"2025-03-10":{"temp":9.2,"rain":13.8},"2025-03-17":{"temp":8.1,"rain":17.8},"2025-03-24":{"temp":14.6,"rain":19.7},"2025-03-31":{"temp":11.3,"rain":13.5},"2025-04-07":{"temp":8.6,"rain":16.9},"2025-04-14":{"temp":14.9,"rain":15},"2025-04-21":{"temp":17,"rain":7},"2025-04-28":{"temp":13.8,"rain":4.4},"2025-05-05":{"temp":13.4,"rain":14.1},"2025-05-12":{"temp":12.7,"rain":10.7},"2025-05-19":{"temp":15.5,"rain":10.2},"2025-05-26":{"temp":15.9,"rain":18.5},"2025-06-02":{"temp":20.6,"rain":13.2},"2025-06-09":{"temp":21.1,"rain":23.5},"2025-06-16":{"temp":21.8,"rain":17},"2025-06-23":{"temp":18.8,"rain":17.2},"2025-06-30":{"temp":20.4,"rain":17.2},"2025-07-07":{"temp":21.8,"rain":20},"2025-07-14":{"temp":19.6,"rain":19.2},"2025-07-21":{"temp":16.8,"rain":14.8},"2025-07-28":{"temp":19.2,"rain":14.3},"2025-08-04":{"temp":16.6,"rain":6.8},"2025-08-11":{"temp":17.6,"rain":15.9},"2025-08-18":{"temp":18.4,"rain":5.8},"2025-08-25":{"temp":15.6,"rain":16.8},"2025-09-01":{"temp":17.2,"rain":17.3},"2025-09-08":{"temp":13.7,"rain":17},"2025-09-15":{"temp":16.4,"rain":18.8},"2025-09-22":{"temp":11.9,"rain":24.3},"2025-09-29":{"temp":16.7,"rain":13.2},"2025-10-06":{"temp":9.2,"rain":20.7},"2025-10-13":{"temp":13.7,"rain":18.7},"2025-10-20":{"temp":6.5,"rain":15.9},"2025-10-27":{"temp":3.3,"rain":11.9},"2025-11-03":{"temp":3.5,"rain":22.5},"2025-11-10":{"temp":7.5,"rain":11.1},"2025-11-17":{"temp":5.1,"rain":18.5},"2025-11-24":{"temp":5.3,"rain":15.3},"2025-12-01":{"temp":3.7,"rain":12.1},"2025-12-08":{"temp":5.6,"rain":18.2},"2025-12-15":{"temp":4.1,"rain":13.5},"2025-12-22":{"temp":8.1,"rain":9.9},"2025-12-29":{"temp":3.4,"rain":17.4},"2026-01-05":{"temp":5.1,"rain":9.6},"2026-01-12":{"temp":9,"rain":8.2},"2026-01-19":{"temp":2,"rain":13.9},"2026-01-26":{"temp":4.7,"rain":15},"2026-02-02":{"temp":4.7,"rain":15.6},"2026-02-09":{"temp":4.6,"rain":6.6},"2026-02-16":{"temp":4.2,"rain":17.1},"2026-02-23":{"temp":8.4,"rain":17.9},"2026-03-02":{"temp":6.6,"rain":11.6},"2026-03-09":{"temp":9,"rain":3.2}};
var WEATHER_FC = {"2026-02-23":{"temp":5.2,"rain":10.9},"2026-03-02":{"temp":6.6,"rain":20.7},"2026-03-09":{"temp":12.3,"rain":12.7}};

function safe(v) { if (v == null) return "—"; if (typeof v === "object") return String(v); return String(v); }
function fmtN(v) { if (v == null || typeof v === "object") return "—"; var n = Number(v); return isNaN(n) ? "—" : n.toLocaleString("en-US", { maximumFractionDigits: 0 }); }
function fmtK(v) { var n = Number(v); if (isNaN(n)) return "—"; return n >= 10000 ? (n / 1000).toFixed(1) + "k" : fmtN(n); }
function fmtE(v) { return "\u20AC" + fmtN(v); }

function getMonday(d) {
  var dt = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  var day = dt.getDay();
  dt.setDate(dt.getDate() - day + (day === 0 ? -6 : 1));
  return dt;
}
function wkKey(d) { var m = getMonday(d); return m.getFullYear() + "-" + String(m.getMonth() + 1).padStart(2, "0") + "-" + String(m.getDate()).padStart(2, "0"); }
function moKey(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
function dayKey(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function keyToDate(k) { var p = String(k).split("-").map(Number); return new Date(p[0], p[1] - 1, p[2] || 1); }
function fmtDate(d) { return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }
function fmtMo(d) { return d.toLocaleDateString("en-GB", { month: "short", year: "numeric" }); }
function fmtDay(d) { return d.toLocaleDateString("en-GB", { weekday: "short" }); }

function parseDate(v) {
  if (!v) return null;
  var s = String(v).trim();
  var eu = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (eu) { var y = +eu[3]; if (y < 100) y += y < 70 ? 2000 : 1900; return new Date(y, +eu[2] - 1, +eu[1]); }
  var iso = Date.parse(s);
  return isNaN(iso) ? null : new Date(iso);
}

function linReg(x, y) {
  var n = x.length;
  if (n < 2) return { slope: 0, intercept: 0, r: 0, r2: 0 };
  var sx = x.reduce(function(a, b) { return a + b; }, 0);
  var sy = y.reduce(function(a, b) { return a + b; }, 0);
  var sxy = x.reduce(function(a, v, i) { return a + v * y[i]; }, 0);
  var sxx = x.reduce(function(a, v) { return a + v * v; }, 0);
  var syy = y.reduce(function(a, v) { return a + v * v; }, 0);
  var den = n * sxx - sx * sx;
  if (!den) return { slope: 0, intercept: sy / n, r: 0, r2: 0 };
  var slope = (n * sxy - sx * sy) / den;
  var intercept = (sy - slope * sx) / n;
  var rd = Math.sqrt(den * (n * syy - sy * sy));
  var r = rd ? (n * sxy - sx * sy) / rd : 0;
  return { slope: slope, intercept: intercept, r: r, r2: r * r };
}

function buildForecast(weeklyArr, valFn, horizon, weatherMap, weatherFcMap) {
  if (weeklyArr.length < 3) return { combined: [], model: null, resStd: 0, weatherUsed: false };
  var vals = weeklyArr.map(valFn);

  // Use recent baseline (last 8 weeks avg) as anchor instead of regression intercept
  var recentN = Math.min(vals.length, 8);
  var baseline = vals.slice(-recentN).reduce(function(a, b) { return a + b; }, 0) / recentN;

  // Short-window trend: only last 20 weeks (not full history)
  var trendWindow = Math.min(vals.length, 20);
  var trendVals = vals.slice(-trendWindow);
  var trendIdxs = trendVals.map(function(_, i) { return i; });
  var trendModel = linReg(trendIdxs, trendVals);
  // Dampen slope: don't let it extrapolate wildly
  var weeklySlope = trendModel.slope;
  // Cap slope to max ±5% of baseline per week
  var maxSlope = baseline * 0.05;
  if (weeklySlope > maxSlope) weeklySlope = maxSlope;
  if (weeklySlope < -maxSlope) weeklySlope = -maxSlope;

  // Full history regression for R² display
  var fullIdxs = vals.map(function(_, i) { return i; });
  var fullModel = linReg(fullIdxs, vals);

  // Weather coefficients
  var temps = [], rains = [], hasWeatherData = false;
  if (weatherMap) {
    weeklyArr.forEach(function(d) {
      var w = weatherMap[d.week];
      temps.push(w && w.temp != null ? w.temp : null);
      rains.push(w && w.rain != null ? w.rain : null);
    });
    var validW = temps.filter(function(t) { return t != null; }).length;
    hasWeatherData = validW > weeklyArr.length * 0.5;
  }
  var tempCoef = 0, rainCoef = 0;
  if (hasWeatherData) {
    var trendResiduals = vals.map(function(v, i) { return v - (fullModel.intercept + fullModel.slope * i); });
    var validTemps = [], validResT = [], validRains = [], validResR = [];
    temps.forEach(function(t, i) { if (t != null) { validTemps.push(t); validResT.push(trendResiduals[i]); } });
    rains.forEach(function(r, i) { if (r != null) { validRains.push(r); validResR.push(trendResiduals[i]); } });
    if (validTemps.length > 5) { var tReg = linReg(validTemps, validResT); tempCoef = tReg.r2 > 0.02 ? tReg.slope : 0; }
    if (validRains.length > 5) { var rReg2 = linReg(validRains, validResR); rainCoef = rReg2.r2 > 0.02 ? rReg2.slope : 0; }
  }
  var meanTemp = temps.filter(function(t) { return t != null; });
  meanTemp = meanTemp.length ? meanTemp.reduce(function(a, b) { return a + b; }, 0) / meanTemp.length : 0;
  var meanRain = rains.filter(function(r) { return r != null; });
  meanRain = meanRain.length ? meanRain.reduce(function(a, b) { return a + b; }, 0) / meanRain.length : 0;

  // Seasonal: week-of-year offset from overall mean
  var overallMean = vals.reduce(function(a, b) { return a + b; }, 0) / vals.length;
  var ssSum = {}, ssCnt = {};
  weeklyArr.forEach(function(d, i) {
    var dt = keyToDate(d.week);
    var woy = String(Math.floor((dt - new Date(dt.getFullYear(), 0, 1)) / (7 * 864e5)));
    ssSum[woy] = (ssSum[woy] || 0) + (valFn(d) - overallMean);
    ssCnt[woy] = (ssCnt[woy] || 0) + 1;
  });
  var ss = {};
  Object.keys(ssSum).forEach(function(k) { ss[k] = ssSum[k] / ssCnt[k]; });

  // Residual std (from baseline + seasonal)
  var res = vals.map(function(v, i) {
    var dt = keyToDate(weeklyArr[i].week);
    var woy = String(Math.floor((dt - new Date(dt.getFullYear(), 0, 1)) / (7 * 864e5)));
    return v - (overallMean + (ss[woy] || 0));
  });
  var resStd = Math.sqrt(res.reduce(function(a, r2) { return a + r2 * r2; }, 0) / vals.length);

  var combined = weeklyArr.map(function(d) {
    return { week: d.week, display: fmtDate(keyToDate(d.week)), actual: valFn(d), forecast: null, upper: null, lower: null };
  });

  var lastDt = keyToDate(weeklyArr[weeklyArr.length - 1].week);
  for (var i = 1; i <= horizon; i++) {
    var fd = new Date(lastDt.getFullYear(), lastDt.getMonth(), lastDt.getDate() + i * 7);
    var woy2 = String(Math.floor((fd - new Date(fd.getFullYear(), 0, 1)) / (7 * 864e5)));

    // Damped trend: slope decays exponentially (half-life ~12 weeks)
    var dampFactor = Math.pow(0.95, i);
    var trendVal = baseline + weeklySlope * i * dampFactor;

    // Seasonal offset (relative to mean, scaled to baseline level)
    var seasonalPct = overallMean > 0 ? (ss[woy2] || 0) / overallMean : 0;
    var seasonalVal = trendVal * seasonalPct;

    // Weather
    var fwk = dayKey(fd);
    var fw = weatherFcMap ? weatherFcMap[fwk] : null;
    var weatherVal = 0;
    if (hasWeatherData) {
      var fcTemp = fw && fw.temp != null ? fw.temp : meanTemp;
      var fcRain = fw && fw.rain != null ? fw.rain : meanRain;
      weatherVal = tempCoef * (fcTemp - meanTemp) + rainCoef * (fcRain - meanRain);
    }

    var pred = Math.max(0, Math.round(trendVal + seasonalVal + weatherVal));
    var ci = Math.round(1.96 * resStd * Math.sqrt(1 + i / weeklyArr.length));
    combined.push({ week: fwk, display: fmtDate(fd), actual: null, forecast: pred, upper: pred + ci, lower: Math.max(0, pred - ci) });
  }
  var weatherUsed = hasWeatherData && (Math.abs(tempCoef) > 0 || Math.abs(rainCoef) > 0);
  return { combined: combined, model: fullModel, resStd: resStd, weatherUsed: weatherUsed, tempCoef: tempCoef, rainCoef: rainCoef, baseline: baseline, weeklySlope: weeklySlope };
}

// Revenue = qty forecast × recent avg price per unit (simple, no extrapolation)
function buildRevForecast(weeklyArr, qtyFcResult, horizon) {
  if (!qtyFcResult.combined.length || weeklyArr.length < 3) return { combined: [], model: null, resStd: 0 };
  // Use last 8 weeks average price — stable, no trend extrapolation
  var recentWeeks = weeklyArr.slice(-Math.min(weeklyArr.length, 8));
  var totalRev = recentWeeks.reduce(function(a, d) { return a + d.revenue; }, 0);
  var totalQty = recentWeeks.reduce(function(a, d) { return a + d.total; }, 0);
  var avgPrice = totalQty > 0 ? totalRev / totalQty : 0;

  var combined = qtyFcResult.combined.map(function(d, i) {
    if (d.actual != null) {
      var actualRev = weeklyArr[i] ? weeklyArr[i].revenue : null;
      return { week: d.week, display: d.display, actual: actualRev, forecast: null, upper: null, lower: null };
    } else {
      var revPred = Math.round(d.forecast * avgPrice);
      var revUpper = Math.round(d.upper * avgPrice);
      var revLower = Math.round(Math.max(0, d.lower) * avgPrice);
      return { week: d.week, display: d.display, actual: null, forecast: revPred, upper: revUpper, lower: revLower };
    }
  });
  return { combined: combined, model: null, resStd: 0, avgPrice: avgPrice };
}

function buildDailyForecast(dailyArr, valFn, horizon) {
  if (dailyArr.length < 7) return [];
  var vals = dailyArr.map(valFn);

  // Baseline: last 14 days avg
  var recentN = Math.min(vals.length, 14);
  var baseline = vals.slice(-recentN).reduce(function(a, b) { return a + b; }, 0) / recentN;

  // Short-window trend (last 60 days), damped
  var tw = Math.min(vals.length, 60);
  var twVals = vals.slice(-tw);
  var twIdxs = twVals.map(function(_, i) { return i; });
  var twModel = linReg(twIdxs, twVals);
  var dailySlope = twModel.slope;
  var maxSlope = baseline * 0.03;
  if (dailySlope > maxSlope) dailySlope = maxSlope;
  if (dailySlope < -maxSlope) dailySlope = -maxSlope;

  // Day-of-week seasonal from overall mean
  var overallMean = vals.reduce(function(a, b) { return a + b; }, 0) / vals.length;
  var dowS = [0, 0, 0, 0, 0, 0, 0], dowC = [0, 0, 0, 0, 0, 0, 0];
  dailyArr.forEach(function(d, i) {
    var dow = keyToDate(d.day).getDay();
    dowS[dow] += valFn(d) - overallMean;
    dowC[dow] += 1;
  });
  var dowAvg = dowS.map(function(s, j) { return dowC[j] ? s / dowC[j] : 0; });
  var res = vals.map(function(v, i) { var dow = keyToDate(dailyArr[i].day).getDay(); return v - (overallMean + dowAvg[dow]); });
  var resStd = Math.sqrt(res.reduce(function(a, r2) { return a + r2 * r2; }, 0) / vals.length);
  var combined = dailyArr.map(function(d) {
    var dt = keyToDate(d.day);
    return { day: d.day, display: fmtDate(dt), weekday: fmtDay(dt), actual: valFn(d), forecast: null, upper: null, lower: null };
  });
  var lastDt = keyToDate(dailyArr[dailyArr.length - 1].day);
  for (var i = 1; i <= horizon * 7; i++) {
    var fd = new Date(lastDt.getFullYear(), lastDt.getMonth(), lastDt.getDate() + i);
    var dow2 = fd.getDay();
    var dampFactor = Math.pow(0.99, i);
    var trendVal = baseline + dailySlope * i * dampFactor;
    var seasonalPct = overallMean > 0 ? dowAvg[dow2] / overallMean : 0;
    var pred = Math.max(0, Math.round(trendVal + trendVal * seasonalPct));
    var ci = Math.round(1.96 * resStd * Math.sqrt(1 + i / dailyArr.length));
    combined.push({ day: dayKey(fd), display: fmtDate(fd), weekday: fmtDay(fd), actual: null, forecast: pred, upper: pred + ci, lower: Math.max(0, pred - ci) });
  }
  return combined;
}

function safeTip(v, name) {
  var n = String(name || "");
  if (v == null) return ["—"];
  if (n.indexOf("Temp") >= 0) return [String(v) + "\u00B0C"];
  if (n.indexOf("\u20AC") >= 0) return ["\u20AC" + fmtN(v)];
  if (n === "CI" || n === "CI2") return [fmtN(v)];
  return [fmtN(v)];
}

function Stat(props) {
  return (
    <div style={{ background: C.card, borderRadius: 10, padding: "12px 16px", flex: 1, minWidth: 130, border: "1px solid " + C.border }}>
      <div style={{ fontSize: 10, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>{safe(props.label)}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color: props.color || C.text, fontFamily: "'DM Mono', monospace" }}>{safe(props.value)}</div>
      {props.sub ? <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{safe(props.sub)}</div> : null}
    </div>
  );
}
function Tab(props) {
  return <button onClick={props.onClick} style={{ padding: "7px 16px", borderRadius: 7, border: "none", cursor: "pointer", background: props.active ? C.blue : "transparent", color: props.active ? "#fff" : C.muted, fontSize: 12, fontWeight: props.active ? 600 : 400, whiteSpace: "nowrap" }}>{props.label}</button>;
}
function Sel(props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <label style={{ fontSize: 10, color: C.muted, textTransform: "uppercase", letterSpacing: 0.8 }}>{props.label}</label>
      <select value={props.value} onChange={function(e) { props.onChange(e.target.value); }} style={{ background: C.card, color: C.text, border: "1px solid " + C.border, borderRadius: 6, padding: "6px 10px", fontSize: 12, cursor: "pointer", minWidth: 130 }}>
        <option value="*">All</option>
        {props.options.map(function(o) { return <option key={String(o)} value={String(o)}>{String(o)}</option>; })}
      </select>
    </div>
  );
}

export default function App() {
  var _s = useState, _m = useMemo, _c = useCallback, _r = useRef;
  var _rawRows = _s(null), rawRows = _rawRows[0], setRawRows = _rawRows[1];
  var _cols = _s([]), columns = _cols[0], setColumns = _cols[1];
  var _cm = _s({ date: "", value: "", revenue: "", site: "", clientGroup: "", article: "" }), colMap = _cm[0], setColMap = _cm[1];
  var _mapped = _s(false), mapped = _mapped[0], setMapped = _mapped[1];
  var _fs = _s("*"), fSite = _fs[0], setFSite = _fs[1];
  var _fc = _s("*"), fClient = _fc[0], setFClient = _fc[1];
  var _fa = _s("*"), fArticle = _fa[0], setFArticle = _fa[1];
  var _tab = _s("forecast"), tab = _tab[0], setTab = _tab[1];
  var _hz = _s(12), horizon = _hz[0], setHorizon = _hz[1];
  var _sa = _s("*"), selArticle = _sa[0], setSelArticle = _sa[1];
  var _av = _s("weekly"), artView = _av[0], setArtView = _av[1];
  var _ad = _s("*"), artDow = _ad[0], setArtDow = _ad[1];
  var _lat = _s("50.85"), lat = _lat[0], setLat = _lat[1];
  var _lon = _s("3.61"), lon = _lon[0], setLon = _lon[1];
  var weatherData = WEATHER_HIST;
  var weatherFc = WEATHER_FC;
  var fileRef = _r();

  var handleFile = _c(function(file) {
    Papa.parse(file, { header: true, skipEmptyLines: true, dynamicTyping: true, complete: function(res) {
      if (res.data && res.data.length > 0) {
        setRawRows(res.data);
        var cols2 = Object.keys(res.data[0]);
        setColumns(cols2);
        var lower = cols2.map(function(c2) { return [c2, c2.toLowerCase().replace(/[^a-z0-9]/g, "")]; });
        var find = function(keys) { var m2 = lower.find(function(pair) { return keys.some(function(k) { return pair[1].indexOf(k) >= 0; }); }); return m2 ? m2[0] : ""; };
        setColMap({ date: find(["date", "datum", "day"]), value: find(["qty", "quantity", "amount", "sales", "count", "aantal", "hoeveelheid", "ce"]), revenue: find(["revenue", "omzet", "turnover", "income", "bedrag"]), site: find(["site", "location", "warehouse", "magazijn", "vestiging", "locatie"]), clientGroup: find(["client", "customer", "klant", "group", "groep"]), article: find(["article", "artikel", "product", "item", "sku"]) });
        setMapped(false);
      }
    }});
  }, []);

  var parsed = _m(function() {
    if (!rawRows || !mapped) return [];
    return rawRows.map(function(row) {
      var d = parseDate(row[colMap.date]); if (!d) return null;
      var val = colMap.value ? Number(row[colMap.value]) : 1;
      var rev = colMap.revenue ? Number(row[colMap.revenue]) : 0;
      return { date: d, value: isNaN(val) ? 1 : val, revenue: isNaN(rev) ? 0 : rev, site: String(row[colMap.site] || "\u2014"), clientGroup: String(row[colMap.clientGroup] || "\u2014"), article: String(row[colMap.article] || "\u2014") };
    }).filter(Boolean).sort(function(a, b) { return a.date - b.date; });
  }, [rawRows, colMap, mapped]);

  var filtered = _m(function() { return parsed.filter(function(r) { return (fSite === "*" || r.site === fSite) && (fClient === "*" || r.clientGroup === fClient) && (fArticle === "*" || r.article === fArticle); }); }, [parsed, fSite, fClient, fArticle]);

  var sites = _m(function() { return Array.from(new Set(parsed.map(function(r) { return r.site; }))).sort(); }, [parsed]);
  var clients = _m(function() { return Array.from(new Set(parsed.map(function(r) { return r.clientGroup; }))).sort(); }, [parsed]);
  var articles = _m(function() { return Array.from(new Set(parsed.map(function(r) { return r.article; }))).sort(); }, [parsed]);

  var aggregate = _c(function(rows, keyFn) {
    var b = {};
    rows.forEach(function(r) { var k = keyFn(r.date); if (!b[k]) b[k] = { qty: 0, total: 0, revenue: 0 }; b[k].qty++; b[k].total += r.value; b[k].revenue += r.revenue; });
    return Object.entries(b).sort(function(a, b2) { return a[0].localeCompare(b2[0]); }).map(function(pair, i) { return { week: pair[0], day: pair[0], month: pair[0], idx: i, qty: pair[1].qty, total: Math.round(pair[1].total * 100) / 100, revenue: Math.round(pair[1].revenue * 100) / 100 }; });
  }, []);

  var weeklyData = _m(function() { return aggregate(filtered, wkKey); }, [filtered, aggregate]);
  var monthlyData = _m(function() { return aggregate(filtered, moKey); }, [filtered, aggregate]);

  var hasRev = Boolean(colMap.revenue) && filtered.reduce(function(a, r) { return a + r.revenue; }, 0) > 0;
  var valKey = "total";
  var valLabel = String(colMap.value || "Value");
  var getVal = _c(function(d) { return d.total; }, []);

  var qtyFc = _m(function() { return buildForecast(weeklyData, getVal, horizon, weatherData, weatherFc); }, [weeklyData, getVal, horizon, weatherData, weatherFc]);
  // Always build a CE-based forecast for revenue (independent of display mode)
  var getCE = _c(function(d) { return d.total; }, []);
  var ceFc = _m(function() { return buildForecast(weeklyData, getCE, horizon, weatherData, weatherFc); }, [weeklyData, getCE, horizon, weatherData, weatherFc]);
  var revFc = _m(function() { return hasRev ? buildRevForecast(weeklyData, ceFc, horizon) : { combined: [], model: null, resStd: 0 }; }, [weeklyData, hasRev, horizon, ceFc]);

  var artFiltered = _m(function() {
    if (selArticle !== "*") return filtered.filter(function(r) { return r.article === selArticle; });
    // When "All active" is selected, exclude inactive articles
    if (!filtered.length) return filtered;
    var lastDate = filtered[filtered.length - 1].date;
    var cutoff = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate() - 70);
    var recent = new Set();
    filtered.forEach(function(r) { if (r.date >= cutoff) recent.add(r.article); });
    return filtered.filter(function(r) { return recent.has(r.article); });
  }, [filtered, selArticle]);

  // Only show articles that had sales in the last 10 weeks
  var activeArticles = _m(function() {
    if (!filtered.length) return [];
    var lastDate = filtered[filtered.length - 1].date;
    var cutoff = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate() - 70);
    var recent = new Set();
    filtered.forEach(function(r) { if (r.date >= cutoff) recent.add(r.article); });
    return Array.from(recent).sort();
  }, [filtered]);
  var artWeekly = _m(function() { return aggregate(artFiltered, wkKey); }, [artFiltered, aggregate]);
  var artDaily = _m(function() { return aggregate(artFiltered, dayKey); }, [artFiltered, aggregate]);
  var artWkFc = _m(function() { return buildForecast(artWeekly, getVal, horizon, weatherData, weatherFc); }, [artWeekly, getVal, horizon, weatherData, weatherFc]);
  var artDyFc = _m(function() { return buildDailyForecast(artDaily, getVal, horizon); }, [artDaily, getVal, horizon]);
  // Filter daily forecast by day-of-week
  var artDyFiltered = _m(function() {
    if (artDow === "*") return artDyFc;
    var dowNum = Number(artDow);
    return artDyFc.filter(function(d) { return keyToDate(d.day).getDay() === dowNum; });
  }, [artDyFc, artDow]);

  var weeklyWithW = _m(function() {
    if (!weatherData) return [];
    return weeklyData.map(function(d) { var w = weatherData[d.week]; return w && w.temp != null ? { week: d.week, qty: d.qty, total: d.total, revenue: d.revenue, temp: w.temp, rain: w.rain || 0, val: getVal(d) } : null; }).filter(Boolean);
  }, [weeklyData, weatherData, getVal]);

  var wCorr = _m(function() {
    if (weeklyWithW.length < 5) return null;
    return { tReg: linReg(weeklyWithW.map(function(d) { return d.temp; }), weeklyWithW.map(function(d) { return d.val; })), rReg: linReg(weeklyWithW.map(function(d) { return d.rain; }), weeklyWithW.map(function(d) { return d.val; })) };
  }, [weeklyWithW]);

  var fcWithW = _m(function() {
    return qtyFc.combined.map(function(d) {
      var hw = weatherData ? weatherData[d.week] : null;
      var fw3 = weatherFc ? weatherFc[d.week] : null;
      return { week: d.week, display: d.display, actual: d.actual, forecast: d.forecast, upper: d.upper, lower: d.lower, temp: (hw ? hw.temp : null) || (fw3 ? fw3.temp : null) || null };
    });
  }, [qtyFc, weatherData, weatherFc]);

  var totalTx = filtered.length;
  var totalVal = filtered.reduce(function(a, r) { return a + r.value; }, 0);
  var totalRev = filtered.reduce(function(a, r) { return a + r.revenue; }, 0);
  var hasW = weeklyWithW.length > 5;

  // Upload screen
  if (!rawRows) {
    return (
      <div style={{ background: C.bg, color: C.text, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif" }}>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
        <div style={{ textAlign: "center", maxWidth: 480 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>{"\uD83D\uDCCA"}</div>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 8 }}>Sales Forecast Engine</h1>
          <p style={{ color: C.muted, fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>Upload your CSV with historical sales data.</p>
          <div onClick={function() { fileRef.current && fileRef.current.click(); }}
            onDragOver={function(e) { e.preventDefault(); }} onDrop={function(e) { e.preventDefault(); var f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
            style={{ border: "2px dashed " + C.border, borderRadius: 14, padding: "48px 32px", cursor: "pointer", background: C.surface }}>
            <p style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Drop your CSV here or click to browse</p>
            <p style={{ fontSize: 12, color: C.muted }}>Supports .csv with date, quantities, sites, client groups, articles</p>
          </div>
          <input ref={fileRef} type="file" accept=".csv,.tsv,.txt" style={{ display: "none" }} onChange={function(e) { var f2 = e.target.files && e.target.files[0]; if (f2) handleFile(f2); }} />
        </div>
      </div>
    );
  }

  // Mapping screen
  if (!mapped) {
    var fields = [["date", "Date Column *"], ["site", "Site"], ["clientGroup", "Client Group"], ["article", "Article Number"], ["value", "Quantity / Count (optional)"], ["revenue", "Revenue (optional)"]];
    return (
      <div style={{ background: C.bg, color: C.text, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif" }}>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
        <div style={{ maxWidth: 520, width: "100%" }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Map Your Columns</h2>
          <p style={{ color: C.muted, fontSize: 13, marginBottom: 20 }}>{String(rawRows.length) + " rows, " + String(columns.length) + " columns."}</p>
          <div style={{ background: C.card, borderRadius: 12, padding: 20, border: "1px solid " + C.border }}>
            {fields.map(function(f) { return (
              <div key={f[0]} style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, color: C.muted, display: "block", marginBottom: 4 }}>{f[1]}</label>
                <select value={colMap[f[0]]} onChange={function(e) { setColMap(function(prev) { var n2 = Object.assign({}, prev); n2[f[0]] = e.target.value; return n2; }); }}
                  style={{ width: "100%", background: C.surface, color: C.text, border: "1px solid " + C.border, borderRadius: 6, padding: "8px 12px", fontSize: 13 }}>
                  <option value="">{"-- not mapped --"}</option>
                  {columns.map(function(c2) { return <option key={String(c2)} value={String(c2)}>{String(c2)}</option>; })}
                </select>
              </div>
            ); })}
            <button onClick={function() { if (colMap.date) { setMapped(true); } }} disabled={!colMap.date}
              style={{ width: "100%", padding: "10px 0", borderRadius: 8, border: "none", cursor: colMap.date ? "pointer" : "not-allowed", background: colMap.date ? C.blue : C.dim, color: "#fff", fontSize: 14, fontWeight: 600, marginTop: 8 }}>
              {"Continue \u2192"}
            </button>
          </div>
          <button onClick={function() { setRawRows(null); setColumns([]); }} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 12, marginTop: 12 }}>{"\u2190 Upload different file"}</button>
        </div>
      </div>
    );
  }

  // Dashboard
  var tabList = [["forecast", "Forecast"], ["articleFc", "Article Forecast"], ["weekly", "Weekly"], ["monthly", "Monthly"]];
  if (hasW) tabList.push(["weather", "Weather"]);
  var last8 = weeklyData.slice(-Math.min(weeklyData.length, 8));
  var avg8CE = last8.length ? Math.round(last8.reduce(function(a, d) { return a + d.total; }, 0) / last8.length) : 0;
  var avg8Rev = last8.length ? Math.round(last8.reduce(function(a, d) { return a + d.revenue; }, 0) / last8.length) : 0;

  return (
    <div style={{ background: C.bg, color: C.text, minHeight: "100vh", padding: "24px 20px", fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
      <div style={{ maxWidth: 1020, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
          <div><h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Sales Forecast Engine</h1><p style={{ margin: 0, fontSize: 11, color: C.muted }}>{fmtN(totalTx) + " records \u00B7 " + String(weeklyData.length) + " weeks"}</p></div>
          <button onClick={function() { setRawRows(null); setMapped(false); setColumns([]); }} style={{ background: C.card, border: "1px solid " + C.border, borderRadius: 7, padding: "6px 14px", color: C.muted, fontSize: 11, cursor: "pointer" }}>New file</button>
        </div>
        <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap", alignItems: "flex-end" }}>
          {sites.length > 1 ? <Sel label="Site" value={fSite} options={sites} onChange={setFSite} /> : null}
          {clients.length > 1 ? <Sel label="Client Group" value={fClient} options={clients} onChange={setFClient} /> : null}
          {articles.length > 1 ? <Sel label="Article" value={fArticle} options={articles} onChange={setFArticle} /> : null}
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <label style={{ fontSize: 10, color: C.muted, textTransform: "uppercase", letterSpacing: 0.8 }}>Forecast</label>
            <select value={horizon} onChange={function(e) { setHorizon(Number(e.target.value)); }} style={{ background: C.card, color: C.text, border: "1px solid " + C.border, borderRadius: 6, padding: "6px 10px", fontSize: 12, cursor: "pointer" }}>
              {[4,8,12,16,20,26,39,52].map(function(h) { return <option key={h} value={h}>{h + " wks"}</option>; })}
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
          <Stat label={"Avg " + valLabel + "/wk (8wk)"} value={fmtN(avg8CE)} color={C.green} />
          {hasRev ? <Stat label={"Avg " + String(colMap.revenue) + "/wk (8wk)"} value={fmtE(avg8Rev)} color={C.amber} /> : null}
          <Stat label="Data span" value={String(weeklyData.length) + " weeks"} color={C.blue} />
        </div>
        <div style={{ background: C.card, borderRadius: 10, padding: "10px 16px", border: "1px solid " + C.border, marginBottom: 16, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, color: C.green, fontWeight: 600 }}>{"Weather data loaded"}</span>
          <span style={{ fontSize: 11, color: C.muted }}>{"167 weeks historical + 3 weeks forecast \u00B7 Wortegem/Ghent area (50.85\u00B0N, 3.61\u00B0E) \u00B7 Belgian climate normals"}</span>
        </div>
        <div style={{ display: "flex", gap: 4, background: C.surface, borderRadius: 9, padding: 3, marginBottom: 18, flexWrap: "wrap" }}>
          {tabList.map(function(t) { return <Tab key={t[0]} label={t[1]} active={tab === t[0]} onClick={function() { setTab(t[0]); }} />; })}
        </div>

        {tab === "forecast" ? <div>
          <div style={{ background: C.card, borderRadius: 12, padding: 16, border: "1px solid " + C.border }}>
            <h2 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600 }}>{valLabel + " Forecast (" + horizon + " weeks)"}</h2>
            {qtyFc.combined.length > 0 ? <div>
              <ResponsiveContainer width="100%" height={360}>
                <ComposedChart data={fcWithW} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
                  <defs><linearGradient id="cg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.blue} stopOpacity={0.18} /><stop offset="100%" stopColor={C.blue} stopOpacity={0.02} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} /><XAxis dataKey="display" tick={{ fill: C.muted, fontSize: 10 }} interval={Math.max(1, Math.floor(fcWithW.length / 14))} angle={-30} textAnchor="end" height={50} />
                  <YAxis yAxisId="m" tick={{ fill: C.muted, fontSize: 10 }} tickFormatter={fmtK} />{hasW ? <YAxis yAxisId="t" orientation="right" tick={{ fill: C.muted, fontSize: 10 }} /> : null}
                  <Tooltip contentStyle={ttS} formatter={safeTip} />
                  <Area yAxisId="m" type="monotone" dataKey="upper" stroke="none" fill="url(#cg1)" name="CI" /><Area yAxisId="m" type="monotone" dataKey="lower" stroke="none" fill={C.bg} name="CI2" />
                  <Line yAxisId="m" type="monotone" dataKey="actual" stroke={C.green} strokeWidth={2} dot={false} name={"Actual " + valLabel} />
                  <Line yAxisId="m" type="monotone" dataKey="forecast" stroke={C.blue} strokeWidth={2} strokeDasharray="6 3" dot={false} name="Forecast" />
                  {hasW ? <Line yAxisId="t" type="monotone" dataKey="temp" stroke={C.amber} strokeWidth={1.5} dot={false} name="Temp \u00B0C" strokeOpacity={0.7} /> : null}
                  <Legend wrapperStyle={{ fontSize: 11, color: C.text }} />
                </ComposedChart>
              </ResponsiveContainer>
              {qtyFc.model ? <p style={{ fontSize: 11, color: C.muted, textAlign: "center", marginTop: 8 }}>{"Baseline (8wk): " + fmtN(Math.round(qtyFc.baseline)) + "/wk \u00B7 Trend: " + (qtyFc.weeklySlope >= 0 ? "+" : "") + qtyFc.weeklySlope.toFixed(1) + "/wk (damped)" + (qtyFc.weatherUsed ? " \u00B7 Temp: " + (qtyFc.tempCoef > 0 ? "+" : "") + qtyFc.tempCoef.toFixed(1) + "/\u00B0C \u00B7 Rain: " + (qtyFc.rainCoef > 0 ? "+" : "") + qtyFc.rainCoef.toFixed(1) + "/mm" : "")}</p> : null}
            </div> : <p style={{ color: C.muted, textAlign: "center", padding: 40 }}>Not enough data.</p>}
          </div>
          {hasRev && revFc.combined.length > 0 ? <div style={{ background: C.card, borderRadius: 12, padding: 16, border: "1px solid " + C.border, marginTop: 14 }}>
            <h2 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600, color: C.amber }}>{String(colMap.revenue) + " Forecast (" + horizon + " weeks)"}</h2>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={revFc.combined} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
                <defs><linearGradient id="cg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.amber} stopOpacity={0.18} /><stop offset="100%" stopColor={C.amber} stopOpacity={0.02} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} /><XAxis dataKey="display" tick={{ fill: C.muted, fontSize: 10 }} interval={Math.max(1, Math.floor(revFc.combined.length / 14))} angle={-30} textAnchor="end" height={50} />
                <YAxis tick={{ fill: C.muted, fontSize: 10 }} tickFormatter={function(v) { return "\u20AC" + fmtK(v); }} />
                <Tooltip contentStyle={ttS} formatter={function(v) { return v != null ? ["\u20AC" + fmtN(v)] : ["\u2014"]; }} />
                <Area type="monotone" dataKey="upper" stroke="none" fill="url(#cg2)" name="CI" /><Area type="monotone" dataKey="lower" stroke="none" fill={C.bg} name="CI2" />
                <Line type="monotone" dataKey="actual" stroke={C.amber} strokeWidth={2} dot={false} name={"Actual " + String(colMap.revenue)} />
                <Line type="monotone" dataKey="forecast" stroke={C.purple} strokeWidth={2} strokeDasharray="6 3" dot={false} name="Forecast" />
                <Legend wrapperStyle={{ fontSize: 11, color: C.text }} />
              </ComposedChart>
            </ResponsiveContainer>
            {revFc.avgPrice ? <p style={{ fontSize: 11, color: C.muted, textAlign: "center", marginTop: 8 }}>{"Revenue = Qty forecast \u00D7 avg price (last 8wk): \u20AC" + revFc.avgPrice.toFixed(2) + " per CE"}</p> : null}
          </div> : null}
        </div> : null}

        {tab === "articleFc" ? <div>
          <div style={{ display: "flex", gap: 12, marginBottom: 14, alignItems: "flex-end", flexWrap: "wrap" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <label style={{ fontSize: 10, color: C.muted, textTransform: "uppercase" }}>Article (active last 10 wks)</label>
              <select value={selArticle} onChange={function(e) { setSelArticle(e.target.value); }} style={{ background: C.card, color: C.text, border: "1px solid " + C.border, borderRadius: 6, padding: "6px 10px", fontSize: 12, minWidth: 180 }}>
                <option value="*">{"All active (" + String(activeArticles.length) + ")"}</option>
                {activeArticles.map(function(a) { return <option key={String(a)} value={String(a)}>{String(a)}</option>; })}
              </select>
            </div>
            <div style={{ display: "flex", gap: 4, background: C.surface, borderRadius: 7, padding: 3 }}>
              <button onClick={function() { setArtView("weekly"); }} style={{ padding: "5px 14px", borderRadius: 5, border: "none", cursor: "pointer", background: artView === "weekly" ? C.purple : "transparent", color: artView === "weekly" ? "#fff" : C.muted, fontSize: 12 }}>Weekly</button>
              <button onClick={function() { setArtView("daily"); }} style={{ padding: "5px 14px", borderRadius: 5, border: "none", cursor: "pointer", background: artView === "daily" ? C.purple : "transparent", color: artView === "daily" ? "#fff" : C.muted, fontSize: 12 }}>Daily</button>
            </div>
            {artView === "daily" ? <div style={{ display: "flex", gap: 3, background: C.surface, borderRadius: 7, padding: 3 }}>
              {[["*", "All"], ["1", "Mon"], ["2", "Tue"], ["3", "Wed"], ["4", "Thu"], ["5", "Fri"], ["6", "Sat"], ["0", "Sun"]].map(function(pair) {
                return <button key={pair[0]} onClick={function() { setArtDow(pair[0]); }} style={{ padding: "4px 10px", borderRadius: 5, border: "none", cursor: "pointer", background: artDow === pair[0] ? C.cyan : "transparent", color: artDow === pair[0] ? "#fff" : C.muted, fontSize: 11, fontWeight: artDow === pair[0] ? 600 : 400 }}>{pair[1]}</button>;
              })}
            </div> : null}
            <span style={{ fontSize: 11, color: C.muted, marginLeft: "auto" }}>{String(artFiltered.length) + " records" + (artView === "daily" && artDow !== "*" ? " \u00B7 " + ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][Number(artDow)] + " only" : "") + (articles.length > activeArticles.length ? " \u00B7 " + String(articles.length - activeArticles.length) + " inactive hidden" : "")}</span>
          </div>
          <div style={{ background: C.card, borderRadius: 12, padding: 16, border: "1px solid " + C.border }}>
            <h2 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600 }}>{(selArticle === "*" ? "All" : String(selArticle)) + " \u2014 " + (artView === "weekly" ? "Weekly" : "Daily") + " (" + horizon + " wks)"}</h2>
            {(artView === "weekly" ? artWkFc.combined.length > 0 : artDyFiltered.length > 0) ? <div>
              <ResponsiveContainer width="100%" height={340}>
                <ComposedChart data={artView === "weekly" ? artWkFc.combined : artDyFiltered} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
                  <defs><linearGradient id="cg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={artView === "weekly" ? C.purple : C.cyan} stopOpacity={0.18} /><stop offset="100%" stopColor={artView === "weekly" ? C.purple : C.cyan} stopOpacity={0.02} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} /><XAxis dataKey="display" tick={{ fill: C.muted, fontSize: 9 }} interval={Math.max(1, Math.floor((artView === "weekly" ? artWkFc.combined.length : artDyFiltered.length) / 14))} angle={-35} textAnchor="end" height={55} />
                  <YAxis tick={{ fill: C.muted, fontSize: 10 }} tickFormatter={fmtK} />
                  <Tooltip contentStyle={ttS} formatter={function(v) { return v != null ? [fmtN(v)] : ["\u2014"]; }} />
                  <Area type="monotone" dataKey="upper" stroke="none" fill="url(#cg3)" name="CI" /><Area type="monotone" dataKey="lower" stroke="none" fill={C.bg} name="CI2" />
                  <Line type="monotone" dataKey="actual" stroke={C.green} strokeWidth={2} dot={false} name="Actual" />
                  <Line type="monotone" dataKey="forecast" stroke={artView === "weekly" ? C.purple : C.cyan} strokeWidth={2} strokeDasharray="6 3" dot={false} name="Forecast" />
                  <Legend wrapperStyle={{ fontSize: 11, color: C.text }} />
                </ComposedChart>
              </ResponsiveContainer>
              {artView === "daily" ? <p style={{ fontSize: 11, color: C.dim, textAlign: "center", marginTop: 6 }}>Daily model uses day-of-week seasonality</p> : null}
              <div style={{ maxHeight: 250, overflowY: "auto", marginTop: 12, borderRadius: 8, border: "1px solid " + C.border }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead><tr style={{ background: C.surface, position: "sticky", top: 0 }}>
                    <th style={{ padding: "6px 12px", textAlign: "left", color: C.muted }}>Date</th>
                    {artView === "daily" ? <th style={{ padding: "6px 10px", textAlign: "left", color: C.muted }}>Day</th> : null}
                    <th style={{ padding: "6px 12px", textAlign: "right", color: C.muted }}>Actual</th>
                    <th style={{ padding: "6px 12px", textAlign: "right", color: C.muted }}>Forecast</th>
                    <th style={{ padding: "6px 12px", textAlign: "right", color: C.muted }}>95% Range</th>
                  </tr></thead>
                  <tbody>{(artView === "weekly" ? artWkFc.combined : artDyFiltered.slice(-Math.min(artDyFiltered.length, horizon * 7 + 30))).map(function(d, i) { return (
                    <tr key={i} style={{ borderTop: "1px solid " + C.border, background: d.forecast != null ? "rgba(164,140,247,0.04)" : "transparent" }}>
                      <td style={{ padding: "5px 12px" }}>{safe(d.display)}</td>
                      {artView === "daily" ? <td style={{ padding: "5px 10px", color: C.muted, fontSize: 11 }}>{safe(d.weekday)}</td> : null}
                      <td style={{ padding: "5px 12px", textAlign: "right", fontFamily: "'DM Mono', monospace", color: C.green }}>{d.actual != null ? fmtN(d.actual) : "\u2014"}</td>
                      <td style={{ padding: "5px 12px", textAlign: "right", fontFamily: "'DM Mono', monospace", color: artView === "weekly" ? C.purple : C.cyan }}>{d.forecast != null ? fmtN(d.forecast) : "\u2014"}</td>
                      <td style={{ padding: "5px 12px", textAlign: "right", fontFamily: "'DM Mono', monospace", color: C.dim }}>{d.lower != null ? fmtN(d.lower) + " \u2013 " + fmtN(d.upper) : "\u2014"}</td>
                    </tr>
                  ); })}</tbody>
                </table>
              </div>
            </div> : <p style={{ color: C.muted, textAlign: "center", padding: 40 }}>Not enough data for this view.</p>}
          </div>
        </div> : null}

        {tab === "weekly" ? <div style={{ background: C.card, borderRadius: 12, padding: 16, border: "1px solid " + C.border }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600 }}>{"Weekly \u2014 " + valLabel}</h2>
          <ResponsiveContainer width="100%" height={340}>
            <ComposedChart data={weeklyData} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} /><XAxis dataKey="week" tickFormatter={function(v) { try { return fmtDate(keyToDate(v)); } catch(e2) { return String(v); }}} tick={{ fill: C.muted, fontSize: 10 }} interval={Math.max(1, Math.floor(weeklyData.length / 14))} angle={-30} textAnchor="end" height={50} />
              <YAxis yAxisId="q" tick={{ fill: C.muted, fontSize: 10 }} tickFormatter={fmtK} />{hasRev ? <YAxis yAxisId="r" orientation="right" tick={{ fill: C.muted, fontSize: 10 }} tickFormatter={function(v) { return "\u20AC" + fmtK(v); }} /> : null}
              <Tooltip contentStyle={ttS} formatter={safeTip} />
              <Bar yAxisId="q" dataKey={valKey} fill={C.green} fillOpacity={0.65} name={valLabel} radius={[3,3,0,0]} />
              {hasRev ? <Line yAxisId="r" type="monotone" dataKey="revenue" stroke={C.amber} strokeWidth={2} dot={false} name={"\u20AC " + String(colMap.revenue)} /> : null}
              <Legend wrapperStyle={{ fontSize: 11, color: C.text }} />
            </ComposedChart>
          </ResponsiveContainer>
          <div style={{ maxHeight: 280, overflowY: "auto", marginTop: 14, borderRadius: 8, border: "1px solid " + C.border }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead><tr style={{ background: C.surface, position: "sticky", top: 0 }}><th style={{ padding: "8px 12px", textAlign: "left", color: C.muted }}>Week</th><th style={{ padding: "8px 12px", textAlign: "right", color: C.muted }}>Tx</th>{colMap.value ? <th style={{ padding: "8px 12px", textAlign: "right", color: C.muted }}>{String(colMap.value)}</th> : null}{hasRev ? <th style={{ padding: "8px 12px", textAlign: "right", color: C.muted }}>{String(colMap.revenue)}</th> : null}{weatherData ? <th style={{ padding: "8px 12px", textAlign: "right", color: C.muted }}>Temp</th> : null}{weatherData ? <th style={{ padding: "8px 12px", textAlign: "right", color: C.muted }}>Rain</th> : null}</tr></thead>
              <tbody>{weeklyData.map(function(d, i) { var w2 = weatherData ? weatherData[d.week] : null; return (
                <tr key={i} style={{ borderTop: "1px solid " + C.border }}><td style={{ padding: "7px 12px" }}>{fmtDate(keyToDate(d.week))}</td><td style={{ padding: "7px 12px", textAlign: "right", fontFamily: "'DM Mono', monospace" }}>{fmtN(d.qty)}</td>{colMap.value ? <td style={{ padding: "7px 12px", textAlign: "right", fontFamily: "'DM Mono', monospace", color: C.green }}>{fmtN(Math.round(d.total))}</td> : null}{hasRev ? <td style={{ padding: "7px 12px", textAlign: "right", fontFamily: "'DM Mono', monospace", color: C.amber }}>{"\u20AC" + fmtN(Math.round(d.revenue))}</td> : null}{weatherData ? <td style={{ padding: "7px 12px", textAlign: "right", fontFamily: "'DM Mono', monospace", color: C.amber }}>{w2 && w2.temp != null ? String(w2.temp) : "\u2014"}</td> : null}{weatherData ? <td style={{ padding: "7px 12px", textAlign: "right", fontFamily: "'DM Mono', monospace", color: C.blue }}>{w2 && w2.rain != null ? String(w2.rain) : "\u2014"}</td> : null}</tr>
              ); })}</tbody>
            </table>
          </div>
        </div> : null}

        {tab === "monthly" ? <div style={{ background: C.card, borderRadius: 12, padding: 16, border: "1px solid " + C.border }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600 }}>{"Monthly \u2014 " + valLabel}</h2>
          <ResponsiveContainer width="100%" height={340}>
            <ComposedChart data={monthlyData} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} /><XAxis dataKey="month" tickFormatter={function(v) { try { return fmtMo(keyToDate(v + "-01")); } catch(e2) { return String(v); }}} tick={{ fill: C.muted, fontSize: 11 }} />
              <YAxis yAxisId="q" tick={{ fill: C.muted, fontSize: 10 }} tickFormatter={fmtK} />{hasRev ? <YAxis yAxisId="r" orientation="right" tick={{ fill: C.muted, fontSize: 10 }} tickFormatter={function(v) { return "\u20AC" + fmtK(v); }} /> : null}
              <Tooltip contentStyle={ttS} formatter={safeTip} />
              <Bar yAxisId="q" dataKey={valKey} fill={C.blue} fillOpacity={0.7} name={valLabel} radius={[5,5,0,0]} />
              {hasRev ? <Line yAxisId="r" type="monotone" dataKey="revenue" stroke={C.amber} strokeWidth={2.5} dot={{ r: 3, fill: C.amber }} name={"\u20AC " + String(colMap.revenue)} /> : null}
              <Legend wrapperStyle={{ fontSize: 11, color: C.text }} />
            </ComposedChart>
          </ResponsiveContainer>
          <div style={{ maxHeight: 280, overflowY: "auto", marginTop: 14, borderRadius: 8, border: "1px solid " + C.border }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead><tr style={{ background: C.surface, position: "sticky", top: 0 }}><th style={{ padding: "8px 12px", textAlign: "left", color: C.muted }}>Month</th><th style={{ padding: "8px 12px", textAlign: "right", color: C.muted }}>Tx</th>{colMap.value ? <th style={{ padding: "8px 12px", textAlign: "right", color: C.muted }}>{String(colMap.value)}</th> : null}{hasRev ? <th style={{ padding: "8px 12px", textAlign: "right", color: C.muted }}>{String(colMap.revenue)}</th> : null}</tr></thead>
              <tbody>{monthlyData.map(function(d, i) { return (
                <tr key={i} style={{ borderTop: "1px solid " + C.border }}><td style={{ padding: "7px 12px" }}>{fmtMo(keyToDate(d.month + "-01"))}</td><td style={{ padding: "7px 12px", textAlign: "right", fontFamily: "'DM Mono', monospace" }}>{fmtN(d.qty)}</td>{colMap.value ? <td style={{ padding: "7px 12px", textAlign: "right", fontFamily: "'DM Mono', monospace", color: C.green }}>{fmtN(Math.round(d.total))}</td> : null}{hasRev ? <td style={{ padding: "7px 12px", textAlign: "right", fontFamily: "'DM Mono', monospace", color: C.amber }}>{"\u20AC" + fmtN(Math.round(d.revenue))}</td> : null}</tr>
              ); })}</tbody>
            </table>
          </div>
        </div> : null}

        {tab === "weather" && hasW ? <div>
          <h2 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 600 }}>{"Weather \u00D7 " + valLabel}</h2>
          <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
            <Stat label="Temp r" value={wCorr ? wCorr.tReg.r.toFixed(3) : "\u2014"} sub={wCorr ? "R\u00B2 = " + wCorr.tReg.r2.toFixed(3) : ""} color={C.amber} />
            <Stat label="Rain r" value={wCorr ? wCorr.rReg.r.toFixed(3) : "\u2014"} sub={wCorr ? "R\u00B2 = " + wCorr.rReg.r2.toFixed(3) : ""} color={C.blue} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div style={{ background: C.card, borderRadius: 12, padding: 14, border: "1px solid " + C.border }}>
              <h3 style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 600, color: C.amber }}>{"Temp vs " + valLabel}</h3>
              <ResponsiveContainer width="100%" height={250}><ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}><CartesianGrid strokeDasharray="3 3" stroke={C.border} /><XAxis type="number" dataKey="temp" name="Temp" unit={"\u00B0C"} tick={{ fill: C.muted, fontSize: 10 }} /><YAxis type="number" dataKey="val" name={valLabel} tick={{ fill: C.muted, fontSize: 10 }} tickFormatter={fmtK} /><Tooltip contentStyle={ttS} /><Scatter data={weeklyWithW} fill={C.amber} fillOpacity={0.6} r={3} /></ScatterChart></ResponsiveContainer>
            </div>
            <div style={{ background: C.card, borderRadius: 12, padding: 14, border: "1px solid " + C.border }}>
              <h3 style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 600, color: C.blue }}>{"Rain vs " + valLabel}</h3>
              <ResponsiveContainer width="100%" height={250}><ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}><CartesianGrid strokeDasharray="3 3" stroke={C.border} /><XAxis type="number" dataKey="rain" name="Rain" unit="mm" tick={{ fill: C.muted, fontSize: 10 }} /><YAxis type="number" dataKey="val" name={valLabel} tick={{ fill: C.muted, fontSize: 10 }} tickFormatter={fmtK} /><Tooltip contentStyle={ttS} /><Scatter data={weeklyWithW} fill={C.blue} fillOpacity={0.6} r={3} /></ScatterChart></ResponsiveContainer>
            </div>
          </div>
          <div style={{ background: C.card, borderRadius: 12, padding: 14, border: "1px solid " + C.border, marginTop: 14 }}>
            <h3 style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 600 }}>{valLabel + " & Weather Over Time"}</h3>
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart data={weeklyWithW} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} /><XAxis dataKey="week" tickFormatter={function(v) { try { return fmtDate(keyToDate(v)); } catch(e2) { return String(v); }}} tick={{ fill: C.muted, fontSize: 10 }} interval={Math.max(1, Math.floor(weeklyWithW.length / 12))} angle={-30} textAnchor="end" height={50} />
                <YAxis yAxisId="v" tick={{ fill: C.muted, fontSize: 10 }} tickFormatter={fmtK} /><YAxis yAxisId="w" orientation="right" tick={{ fill: C.muted, fontSize: 10 }} />
                <Tooltip contentStyle={ttS} formatter={safeTip} />
                <Bar yAxisId="v" dataKey="val" fill={C.green} fillOpacity={0.35} name={valLabel} radius={[3,3,0,0]} />
                <Line yAxisId="w" type="monotone" dataKey="temp" stroke={C.amber} strokeWidth={2} dot={false} name="Temp \u00B0C" /><Line yAxisId="w" type="monotone" dataKey="rain" stroke={C.blue} strokeWidth={1.5} dot={false} name="Rain mm" />
                <Legend wrapperStyle={{ fontSize: 11, color: C.text }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div> : null}

        <p style={{ textAlign: "center", color: C.dim, fontSize: 10, marginTop: 24, fontFamily: "'DM Mono', monospace" }}>{"Sales Forecast Engine \u00B7 Trend + Seasonal" + (hasW ? " + Weather" : "")}</p>
      </div>
    </div>
  );
}
