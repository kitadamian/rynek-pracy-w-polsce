/* ==========================================================================
   Rynek pracy / PL — wykresy (Chart.js 4)
   ========================================================================== */

const RynekCharts = (() => {

  const charts = {};
  let monthlyMetric = "rate";
  let deficitBranch = "all";

  function css(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function palette() {
    return {
      ink: css("--ink"),
      ink2: css("--ink-2"),
      muted: css("--muted"),
      line: css("--line"),
      accent: css("--accent"),
      teal: css("--teal"),
      amber: css("--amber"),
      slate: css("--slate"),
      surface: css("--surface"),
      bg: css("--bg")
    };
  }

  const MONTHS_PL = ["sty","lut","mar","kwi","maj","cze","lip","sie","wrz","paź","lis","gru"];

  function monthLabel(iso) {
    const [y, m] = iso.split("-");
    return MONTHS_PL[parseInt(m, 10) - 1] + " " + y.slice(2);
  }

  function fontFamily() {
    return '"Inter", system-ui, sans-serif';
  }

  function monoFamily() {
    return '"IBM Plex Mono", ui-monospace, monospace';
  }

  function baseOptions(p) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      animation: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? false : { duration: 550 },
      plugins: {
        legend: {
          display: false,
          labels: { color: p.ink2, font: { family: fontFamily(), size: 11 }, boxWidth: 10, boxHeight: 10, usePointStyle: true }
        },
        tooltip: {
          backgroundColor: p.ink,
          titleColor: p.bg,
          bodyColor: p.bg,
          borderColor: p.ink,
          borderWidth: 0,
          padding: 10,
          cornerRadius: 2,
          titleFont: { family: monoFamily(), size: 10, weight: "500" },
          bodyFont: { family: fontFamily(), size: 12 },
          displayColors: false
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { color: p.line },
          ticks: { color: p.muted, font: { family: monoFamily(), size: 9.5 }, maxRotation: 0, autoSkipPadding: 12 }
        },
        y: {
          grid: { color: p.line, drawTicks: false },
          border: { display: false },
          ticks: { color: p.muted, font: { family: monoFamily(), size: 9.5 }, padding: 6 }
        }
      }
    };
  }

  /* ---------- 1. miesięczny ---------- */
  function buildMonthly() {
    const ctx = document.getElementById("chartMonthly");
    if (!ctx) return;
    const p = palette();
    const opts = baseOptions(p);
    const isRate = monthlyMetric === "rate";
    const values = isRate ? DATA.rateMonthly : DATA.countMonthly;

    opts.scales.y.ticks.callback = v => isRate ? v.toFixed(1).replace(".", ",") + "%" : v + " tys.";
    opts.scales.y.suggestedMin = isRate ? 4.4 : 700;
    opts.scales.y.suggestedMax = isRate ? 6.4 : 1000;
    opts.plugins.tooltip.callbacks = {
      title: items => {
        const iso = DATA.months[items[0].dataIndex];
        const d = new Date(iso + "-01");
        return d.toLocaleDateString("pl-PL", { month: "long", year: "numeric" });
      },
      label: item => isRate
        ? "Stopa: " + item.parsed.y.toFixed(1).replace(".", ",") + "%"
        : "Bezrobotni: " + item.parsed.y.toFixed(1).replace(".", ",") + " tys."
    };

    charts.monthly = new Chart(ctx, {
      type: "line",
      data: {
        labels: DATA.months.map(monthLabel),
        datasets: [{
          data: values,
          borderColor: p.accent,
          borderWidth: 1.8,
          backgroundColor: hexA(p.accent, 0.10),
          fill: true,
          tension: 0.3,
          pointRadius: values.map((_, i) => i === values.length - 1 ? 4 : 0),
          pointBackgroundColor: p.accent,
          pointBorderColor: p.surface,
          pointBorderWidth: 2
        }]
      },
      options: opts
    });
  }

  /* ---------- 2. długi szereg ---------- */
  function buildLong() {
    const ctx = document.getElementById("chartLong");
    if (!ctx) return;
    const p = palette();
    const opts = baseOptions(p);
    opts.scales.x.ticks.autoSkip = false;
    opts.scales.x.ticks.callback = function (val, idx) {
      const year = DATA.longSeries[idx][0];
      return year % 5 === 0 ? String(year) : "";
    };
    opts.scales.x.ticks.maxRotation = 0;
    opts.scales.y.ticks.callback = v => v + "%";
    opts.scales.y.suggestedMin = 0;
    opts.scales.y.suggestedMax = 22;
    opts.plugins.tooltip.callbacks = {
      title: items => "Rok " + DATA.longSeries[items[0].dataIndex][0],
      label: item => "Stopa: " + item.parsed.y.toFixed(1).replace(".", ",") + "%"
    };

    charts.long = new Chart(ctx, {
      type: "line",
      data: {
        labels: DATA.longSeries.map(d => d[0]),
        datasets: [{
          data: DATA.longSeries.map(d => d[1]),
          borderColor: p.ink,
          borderWidth: 1.6,
          backgroundColor: hexA(p.accent, 0.09),
          fill: true,
          tension: 0.18,
          pointRadius: DATA.longSeries.map(d => [2002, 2003, 2026].includes(d[0]) ? 3.5 : 0),
          pointBackgroundColor: p.accent,
          pointBorderColor: p.surface,
          pointBorderWidth: 1.5
        }]
      },
      options: opts
    });
  }

  /* ---------- 3. województwa ---------- */
  function buildRegions() {
    const ctx = document.getElementById("chartRegions");
    if (!ctx) return;
    const p = palette();
    const opts = baseOptions(p);
    const sorted = [...DATA.regions].sort((a, b) => a.rate - b.rate);
    opts.indexAxis = "y";
    opts.interaction = { mode: "nearest", intersect: true };
    opts.scales.x.grid = { color: p.line, drawTicks: false };
    opts.scales.x.border = { display: false };
    opts.scales.x.ticks.callback = v => v + "%";
    opts.scales.x.suggestedMin = 0;
    opts.scales.x.suggestedMax = 10;
    opts.scales.y.grid = { display: false };
    opts.scales.y.border = { color: p.line };
    opts.scales.y.ticks.font = { family: fontFamily(), size: 10.5 };
    opts.scales.y.ticks.color = p.ink2;
    opts.plugins.tooltip.callbacks = {
      label: item => "Stopa: " + item.parsed.x.toFixed(1).replace(".", ",") + "% (" +
        (item.parsed.x - DATA.POLAND_RATE >= 0 ? "+" : "") + (item.parsed.x - DATA.POLAND_RATE).toFixed(1).replace(".", ",") + " p.p. od Polski)"
    };
    opts.onClick = (evt, els) => {
      if (els.length && window.RynekApp) {
        window.RynekApp.selectRegionFromChart(sorted[els[0].index].name);
      }
    };

    charts.regions = new Chart(ctx, {
      type: "bar",
      data: {
        labels: sorted.map(r => r.name),
        datasets: [{
          data: sorted.map(r => r.rate),
          backgroundColor: sorted.map(r => r.rate >= DATA.POLAND_RATE ? hexA(p.accent, 0.85) : hexA(p.teal, 0.8)),
          hoverBackgroundColor: sorted.map(r => r.rate >= DATA.POLAND_RATE ? p.accent : p.teal),
          borderWidth: 0,
          borderRadius: 1,
          barPercentage: 0.72
        }]
      },
      options: opts,
      plugins: [{
        id: "polandLine",
        afterDatasetsDraw(chart) {
          const { ctx, chartArea, scales } = chart;
          const x = scales.x.getPixelForValue(DATA.POLAND_RATE);
          ctx.save();
          ctx.beginPath();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = palette().ink;
          ctx.lineWidth = 1;
          ctx.moveTo(x, chartArea.top);
          ctx.lineTo(x, chartArea.bottom);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = palette().ink;
          ctx.font = "500 9px " + monoFamily();
          ctx.textAlign = "center";
          ctx.fillText("PL 5,8%", x, chartArea.top - 6);
          ctx.restore();
        }
      }]
    });
  }

  /* ---------- 4. struktura bezrobotnych ---------- */
  function buildStructure() {
    const ctx = document.getElementById("chartStructure");
    if (!ctx) return;
    const p = palette();
    const opts = baseOptions(p);
    const sorted = [...DATA.structure].sort((a, b) => a.value - b.value);
    opts.indexAxis = "y";
    opts.scales.x.grid = { color: p.line, drawTicks: false };
    opts.scales.x.border = { display: false };
    opts.scales.x.ticks.callback = v => v + " tys.";
    opts.scales.y.grid = { display: false };
    opts.scales.y.border = { color: p.line };
    opts.scales.y.ticks.font = { family: fontFamily(), size: 10.5 };
    opts.scales.y.ticks.color = p.ink2;
    opts.plugins.tooltip.callbacks = {
      label: item => sorted[item.dataIndex].value.toFixed(1).replace(".", ",") + " tys. (" + sorted[item.dataIndex].share.toFixed(1).replace(".", ",") + "% bezrobotnych)"
    };

    charts.structure = new Chart(ctx, {
      type: "bar",
      data: {
        labels: sorted.map(s => s.label),
        datasets: [{
          data: sorted.map(s => s.value),
          backgroundColor: sorted.map((s, i) => i > 5 ? hexA(p.accent, 0.85) : hexA(p.slate, 0.7)),
          hoverBackgroundColor: sorted.map((s, i) => i > 5 ? p.accent : p.slate),
          borderRadius: 1,
          barPercentage: 0.7
        }]
      },
      options: opts
    });
  }

  /* ---------- 5. struktura wieku ---------- */
  function buildAge() {
    const ctx = document.getElementById("chartAge");
    if (!ctx) return;
    const p = palette();
    const opts = baseOptions(p);
    const years = DATA.ageStructure.years;
    const cut = DATA.ageStructure.forecastFrom;

    opts.scales.y.ticks.callback = v => v + "%";
    opts.scales.y.suggestedMin = 0;
    opts.scales.y.suggestedMax = 70;
    opts.plugins.legend.display = true;
    opts.plugins.legend.position = "bottom";
    opts.plugins.legend.align = "start";
    opts.plugins.tooltip.callbacks = {
      title: items => "Rok " + years[items[0].dataIndex],
      label: item => item.dataset.label + ": " + item.parsed.y.toFixed(1).replace(".", ",") + "%"
    };

    const dash = c => (c.p0DataIndex >= cut - 1) ? [5, 4] : undefined;

    function series(label, arr, color) {
      return {
        label,
        data: arr,
        borderColor: color,
        backgroundColor: color,
        borderWidth: 1.8,
        tension: 0.25,
        pointRadius: years.map((_, i) => i >= cut ? 2.5 : 0),
        pointBackgroundColor: color,
        pointBorderColor: p.surface,
        pointBorderWidth: 1,
        segment: { borderDash: dash }
      };
    }

    charts.age = new Chart(ctx, {
      type: "line",
      data: {
        labels: years,
        datasets: [
          series("Wiek przedprodukcyjny", DATA.ageStructure.pre, p.amber),
          series("Wiek produkcyjny", DATA.workingShare.map(w => w[1]), p.teal),
          series("Wiek poprodukcyjny", DATA.ageStructure.post, p.accent)
        ]
      },
      options: opts
    });
  }

  /* ---------- 6. BAEL wiek ---------- */
  function buildBaelAge() {
    const ctx = document.getElementById("chartBaelAge");
    if (!ctx) return;
    const p = palette();
    const opts = baseOptions(p);
    opts.plugins.tooltip.callbacks = {
      label: item => "Stopa bezrobocia: " + item.parsed.y.toFixed(1).replace(".", ",") + "%"
    };
    opts.scales.y.ticks.callback = v => v + "%";
    opts.scales.y.suggestedMin = 0;
    opts.scales.y.suggestedMax = 15;

    charts.baelAge = new Chart(ctx, {
      type: "bar",
      data: {
        labels: DATA.baelAge.map(d => d.label + " lat"),
        datasets: [{
          data: DATA.baelAge.map(d => d.rate),
          backgroundColor: DATA.baelAge.map(() => hexA(p.accent, 0.88)),
          hoverBackgroundColor: p.accent,
          borderRadius: 1,
          barPercentage: 0.55
        }]
      },
      options: opts
    });
  }

  /* ---------- 7. zawody deficytowe ---------- */
  function buildDeficit() {
    const ctx = document.getElementById("chartDeficit");
    if (!ctx) return;
    const p = palette();
    const opts = baseOptions(p);
    const rows = deficitRows();

    opts.indexAxis = "y";
    opts.interaction = { mode: "nearest", intersect: true };
    opts.scales.x.grid = { color: p.line, drawTicks: false };
    opts.scales.x.border = { display: false };
    opts.scales.x.ticks.callback = v => v + " powiatów";
    opts.scales.x.suggestedMin = 0;
    opts.scales.x.suggestedMax = 360;
    opts.scales.y.grid = { display: false };
    opts.scales.y.border = { color: p.line };
    opts.scales.y.ticks.font = { family: fontFamily(), size: 10 };
    opts.scales.y.ticks.color = p.ink2;
    opts.scales.y.ticks.callback = function (val, idx) {
      const label = rows[idx] ? rows[idx].name : "";
      return label.length > 56 ? label.slice(0, 54) + "…" : label;
    };
    opts.plugins.tooltip.callbacks = {
      title: items => rows[items[0].dataIndex].name,
      label: item => rows[item.dataIndex].counties + " powiatów · zmiana " +
        (rows[item.dataIndex].change > 0 ? "+" : "") + rows[item.dataIndex].change + " r/r"
    };
    opts.onClick = (evt, els) => {
      if (els.length) {
        const row = rows[els[0].index];
        window.RynekApp && window.RynekApp.highlightProfession(row.name);
      }
    };

    charts.deficit = new Chart(ctx, {
      type: "bar",
      data: {
        labels: rows.map(r => r.name),
        datasets: [{
          data: rows.map(r => r.counties),
          backgroundColor: rows.map(r => branchRGBA(r.branch, 0.88)),
          hoverBackgroundColor: rows.map(r => branchRGBA(r.branch, 1)),
          borderRadius: 1,
          barPercentage: 0.74
        }]
      },
      options: opts
    });

    resizeDeficitWrap(rows.length);
  }

  function deficitRows() {
    const rows = deficitBranch === "all"
      ? DATA.deficit
      : DATA.deficit.filter(d => d.branch === deficitBranch);
    return [...rows].sort((a, b) => b.counties - a.counties);
  }

  function resizeDeficitWrap(n) {
    const wrap = document.getElementById("chartDeficit")?.parentElement;
    if (!wrap) return;
    const per = window.innerWidth < 640 ? 30 : 26;
    wrap.style.height = Math.max(220, n * per + 50) + "px";
  }

  function branchRGBA(branch, alpha) {
    const rgb = DATA.branchColors[branch] || [120, 120, 120];
    const isDark = document.documentElement.dataset.theme === "dark";
    const factor = isDark ? 1.15 : 1;
    return `rgba(${rgb.map(c => Math.min(255, Math.round(c * factor))).join(",")},${alpha})`;
  }

  function hexA(hex, alpha) {
    const h = hex.replace("#", "");
    const full = h.length === 3 ? h.split("").map(c => c + c).join("") : h;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    if ([r, g, b].some(Number.isNaN)) return `rgba(120,120,120,${alpha})`;
    return `rgba(${r},${g},${b},${alpha})`;
  }

  /* ---------- publiczne API ---------- */
  function buildAll() {
    buildMonthly();
    buildLong();
    buildRegions();
    buildStructure();
    buildAge();
    buildBaelAge();
    buildDeficit();
  }

  function rebuildAll() {
    Object.keys(charts).forEach(k => {
      if (charts[k]) { charts[k].destroy(); delete charts[k]; }
    });
    buildAll();
  }

  function setMonthlyMetric(metric) {
    monthlyMetric = metric;
    if (charts.monthly) { charts.monthly.destroy(); delete charts.monthly; }
    buildMonthly();
  }

  function setDeficitBranch(branch) {
    deficitBranch = branch;
    if (charts.deficit) { charts.deficit.destroy(); delete charts.deficit; }
    buildDeficit();
  }

  function init() {
    if (typeof Chart === "undefined") {
      document.querySelectorAll(".chart-wrap").forEach(el => {
        el.innerHTML = '<p class="table-empty">Wykresy wymagają połączenia z internetem.</p>';
      });
      return;
    }
    Chart.defaults.font.family = fontFamily();
    Chart.defaults.color = palette().muted;
    buildAll();

    let t;
    window.addEventListener("resize", () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const n = deficitRows().length;
        resizeDeficitWrap(n);
        if (charts.deficit) charts.deficit.resize();
      }, 150);
    });
  }

  return { init, rebuildAll, setMonthlyMetric, setDeficitBranch };
})();

window.RynekCharts = RynekCharts;
