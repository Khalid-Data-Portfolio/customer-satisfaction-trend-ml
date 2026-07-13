"use strict";

const byId = (id) => document.getElementById(id);
const formatNumber = new Intl.NumberFormat("en-US");
const formatPercent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });

let trendRows = [];
let featureRows = [];
let modelRows = [];
let activeSeries = "avg_rating";

function mean(arr) {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
}

function linregSlope(ys) {
  const n = ys.length;
  if (n < 2) return 0;
  const xs = ys.map((_, i) => i);
  const mx = mean(xs);
  const my = mean(ys);
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i += 1) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) ** 2;
  }
  return den ? num / den : 0;
}

function initSeriesToggle() {
  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      activeSeries = btn.dataset.series;
      drawTrendChart();
    });
  });
}

function renderKpis() {
  const ratings = trendRows.map((r) => r.avg_rating);
  const shares = trendRows.map((r) => r.positive_share);
  const totalReviews = trendRows.reduce((s, r) => s + r.reviews, 0);
  const slope = linregSlope(ratings);
  const first6 = mean(ratings.slice(0, 6));
  const last6 = mean(ratings.slice(-6));
  const roc = modelRows.length ? modelRows[0].roc_auc : 0;
  byId("avgRatingKpi").textContent = mean(ratings).toFixed(2);
  byId("posShareKpi").textContent = formatPercent.format(mean(shares));
  byId("slopeKpi").textContent = `+${slope.toFixed(5)}`;
  byId("improveKpi").textContent = `+${(last6 - first6).toFixed(2)}`;
  byId("reviewsKpi").textContent = formatNumber.format(totalReviews);
  byId("rocKpi").textContent = roc ? roc.toFixed(4) : "—";
}

function drawTrendChart() {
  const svg = byId("chartTrend");
  if (!svg) return;
  const width = svg.clientWidth || 820;
  const height = svg.clientHeight || 360;
  const pad = { top: 24, right: 18, bottom: 46, left: 48 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  if (!trendRows.length) { svg.setAttribute("viewBox", `0 0 ${width} ${height}`); return; }
  const maxX = trendRows.length - 1;
  const x = (i) => pad.left + (maxX ? (i / maxX) * innerW : innerW / 2);
  const y = (v) => pad.top + innerH - (v / 100) * innerH;
  const lines = [];
  const dots = [];
  const defs = [
    { key: "avg_rating", scale: (v) => (v / 5) * 100, color: "var(--green)", label: "Avg rating" },
    { key: "positive_share", scale: (v) => v * 100, color: "var(--accent)", label: "Positive share" },
  ];
  defs.forEach((d) => {
    if (activeSeries !== "both" && activeSeries !== d.key) return;
    const pts = trendRows.map((r, i) => ({ x: x(i), y: y(d.scale(r[d.key])), r, i }));
    const path = pts.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
    lines.push(`<path class="line" d="${path}" style="stroke:${d.color}"></path>`);
    pts.forEach((p) => {
      const real = d.key === "avg_rating" ? `${p.r.avg_rating.toFixed(2)}★` : `${Math.round(p.r.positive_share * 100)}%`;
      dots.push(`<circle class="dot" cx="${p.x}" cy="${p.y}" r="3.2" style="fill:${d.color}" data-tip="${p.r.review_month}&#10;${d.label}: ${real}&#10;Reviews: ${p.r.reviews}"></circle>`);
    });
  });
  const grid = [0, 25, 50, 75, 100]
    .map((s) => {
      const gy = pad.top + innerH - (s / 100) * innerH;
      return `<line class="grid-line" x1="${pad.left}" x2="${pad.left + innerW}" y1="${gy}" y2="${gy}"></line><text class="chart-label" x="${pad.left - 8}" y="${gy + 4}" text-anchor="end">${s}%</text>`;
    })
    .join("");
  const step = Math.ceil(trendRows.length / 12);
  const labels = trendRows
    .map((r, i) => ({ r, i }))
    .filter(({ i }) => i % step === 0 || i === trendRows.length - 1)
    .map(({ r, i }) => `<text class="chart-label" x="${x(i)}" y="${height - 16}" text-anchor="middle">${r.review_month.slice(0, 7)}</text>`)
    .join("");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = `${grid}<line class="axis" x1="${pad.left}" x2="${pad.left}" y1="${pad.top}" y2="${pad.top + innerH}"></line><line class="axis" x1="${pad.left}" x2="${pad.left + innerW}" y1="${pad.top + innerH}" y2="${pad.top + innerH}"></line>${lines.join("")}${dots.join("")}${labels}<text class="chart-label" x="${pad.left + 8}" y="${pad.top + 14}" fill="var(--green)">Avg rating</text>${activeSeries === "both" ? `<text class="chart-label" x="${pad.left + 88}" y="${pad.top + 14}" fill="var(--accent)">Positive share</text>` : ""}`;
}

function cleanFeature(name) {
  return name.replace(/^text__/, "").replace(/_/g, " ");
}

function renderFeatureImportance() {
  const maxAbs = Math.max(...featureRows.map((f) => Math.abs(f.abs_coefficient)), 1);
  const sorted = [...featureRows].sort((a, b) => Math.abs(b.abs_coefficient) - Math.abs(a.abs_coefficient)).slice(0, 15);
  byId("impactList").innerHTML = sorted
    .map((f) => {
      const pct = (Math.abs(f.abs_coefficient) / maxAbs) * 100;
      const signed = f.coefficient >= 0 ? "+" : "";
      return `<div class="impact-row" data-tip="${cleanFeature(f.feature)}&#10;Coefficient: ${signed}${f.coefficient.toFixed(3)}"><span class="name">${cleanFeature(f.feature)}</span><span class="impact-track"><span class="impact-fill" style="width:${pct}%"></span></span><span class="val">${signed}${f.coefficient.toFixed(2)}</span></div>`;
    })
    .join("");
}

function renderModelTable() {
  const roc = Math.max(...modelRows.map((m) => m.roc_auc), 0);
  const rows = modelRows
    .map((m) => {
      const isBest = Math.abs(m.roc_auc - roc) < 1e-9;
      return `<tr class="${isBest ? "best" : ""}"><td>Logistic Regression</td><td>${(m.accuracy * 100).toFixed(1)}%</td><td>${(m.precision * 100).toFixed(1)}%</td><td>${(m.recall * 100).toFixed(1)}%</td><td>${(m.f1 * 100).toFixed(1)}%</td><td>${(m.roc_auc * 100).toFixed(1)}%</td></tr>`;
    })
    .join("");
  byId("modelTable").innerHTML = `<table class="data-table"><thead><tr><th>Model</th><th>Accuracy</th><th>Precision</th><th>Recall</th><th>F1</th><th>ROC AUC</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function triggerReaction() {
  document.querySelectorAll(".kpi-card, .panel").forEach((target) => {
    target.classList.remove("is-reacting");
    window.requestAnimationFrame(() => target.classList.add("is-reacting"));
  });
}

function initTooltips() {
  const tip = byId("chartTooltip");
  if (!tip) return;
  document.addEventListener("mouseover", (event) => {
    const node = event.target.closest("[data-tip]");
    if (!node) return;
    tip.textContent = node.getAttribute("data-tip").replace(/&#10;/g, "\n");
    tip.classList.add("is-visible");
  });
  document.addEventListener("mousemove", (event) => {
    if (!tip.classList.contains("is-visible")) return;
    const offset = 14;
    let left = event.clientX + offset;
    let top = event.clientY + offset;
    const rect = tip.getBoundingClientRect();
    if (left + rect.width > window.innerWidth) left = event.clientX - rect.width - offset;
    if (top + rect.height > window.innerHeight) top = event.clientY - rect.height - offset;
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  });
  document.addEventListener("mouseout", (event) => {
    const node = event.target.closest("[data-tip]");
    if (!node) return;
    tip.classList.remove("is-visible");
  });
}

async function boot() {
  const [trend, features, models] = await Promise.all([
    fetch("data/trend.json").then((r) => r.json()),
    fetch("data/feature_importance.json").then((r) => r.json()),
    fetch("data/model_metrics.json").then((r) => r.json()),
  ]);
  trendRows = trend;
  featureRows = features;
  modelRows = models;
  initSeriesToggle();
  initTooltips();
  renderKpis();
  renderFeatureImportance();
  renderModelTable();
  drawTrendChart();
  window.addEventListener("resize", drawTrendChart);
}

boot();
