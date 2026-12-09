/* ==========================================================================
   Rynek pracy / PL — interakcje
   ========================================================================== */

(() => {

  /* ---------- motyw ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const isDark = theme === "dark";
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute("aria-label", isDark ? "Włącz tryb jasny" : "Włącz tryb ciemny");
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = isDark ? "#131210" : "#f4f0e6";
  }

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(prefersDark ? "dark" : "light");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      if (window.RynekCharts) window.RynekCharts.rebuildAll();
    });
  }

  /* ---------- menu mobilne ---------- */
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");

  function closeMenu() {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Otwórz menu");
    mobileNav.hidden = true;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      if (open) { closeMenu(); return; }
      menuToggle.setAttribute("aria-expanded", "true");
      menuToggle.setAttribute("aria-label", "Zamknij menu");
      mobileNav.hidden = false;
    });
    mobileNav.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));
    window.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
    window.addEventListener("resize", () => { if (window.innerWidth >= 760) closeMenu(); });
  }

  function plural(n, one, few, many) {
    if (n === 1) return one;
    const rest = n % 10, tens = n % 100;
    if (rest >= 2 && rest <= 4 && (tens < 10 || tens >= 20)) return few;
    return many;
  }

  /* ---------- scrollspy + pasek postępu ---------- */
  const navLinks = [...document.querySelectorAll(".main-nav a")];
  const sections = navLinks
    .map(a => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(s => spy.observe(s));
  }

  const progressBar = document.getElementById("progressBar");
  if (progressBar) {
    let ticking = false;
    const update = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
      progressBar.style.width = pct + "%";
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- przełącznik miary ---------- */
  const segButtons = document.querySelectorAll("#chartMonthly ~ * .segmented button, .segmented button");
  segButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const group = btn.closest(".segmented");
      group.querySelectorAll("button").forEach(b => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      if (window.RynekCharts) window.RynekCharts.setMonthlyMetric(btn.dataset.metric);
    });
  });

  /* ---------- tabela województw ---------- */
  const regionsBody = document.getElementById("regionsTableBody");
  const regionsTable = document.getElementById("regionsTable");
  let sortKey = "rate";
  let sortDir = -1;

  const fmt = n => n.toFixed(1).replace(".", ",");
  const signed = n => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n).toFixed(1).replace(".", ",");

  function renderRegionsTable() {
    if (!regionsBody) return;
    const rows = DATA.regions.map(r => ({ ...r, diff: r.rate - DATA.POLAND_RATE }));
    rows.sort((a, b) => {
      if (sortKey === "name") return sortDir * a.name.localeCompare(b.name, "pl");
      return sortDir * (a[sortKey] - b[sortKey]);
    });

    regionsBody.innerHTML = rows.map(r => {
      const w = Math.min(100, (r.rate / 10) * 100);
      return `<tr>
        <td class="region-name">${r.name}</td>
        <td class="num">${fmt(r.rate)}%</td>
        <td class="num" style="color:${r.diff > 0 ? "var(--accent)" : r.diff < 0 ? "var(--teal)" : "var(--muted)"}">${r.diff === 0 ? "—" : signed(r.diff) + " p.p."}</td>
        <td class="num">${r.change === 0 ? "0,0" : signed(r.change)}</td>
        <td class="bar-cell"><div class="bar-track"><span class="bar-fill ${r.rate < DATA.POLAND_RATE ? "is-low" : ""}" style="width:${w}%"></span></div></td>
      </tr>`;
    }).join("");
  }

  if (regionsTable) {
    regionsTable.querySelectorAll("th button").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.sort;
        if (sortKey === key) sortDir *= -1;
        else { sortKey = key; sortDir = key === "name" ? 1 : -1; }
        regionsTable.querySelectorAll("th button span").forEach(s => s.textContent = "↕");
        const span = btn.querySelector("span");
        if (span) span.textContent = sortDir === 1 ? "↑" : "↓";
        renderRegionsTable();
      });
    });
    renderRegionsTable();
  }

  /* ---------- porównywarka województw ---------- */
  const picker = document.getElementById("regionPicker");
  const results = document.getElementById("compareResults");
  const clearBtn = document.getElementById("clearRegions");
  const selected = new Set(["świętokrzyskie"]);
  const MAX_SELECT = 3;

  function renderPicker() {
    if (!picker) return;
    picker.innerHTML = DATA.regions
      .map(r => `<button type="button" class="region-chip ${selected.has(r.name) ? "is-selected" : ""} ${!selected.has(r.name) && selected.size >= MAX_SELECT ? "is-disabled" : ""}" data-region="${r.name}" aria-pressed="${selected.has(r.name)}">${r.name}</button>`)
      .join("");
  }

  function renderComparison() {
    if (!results) return;
    const list = ["Polska", ...DATA.regions.filter(r => selected.has(r.name)).map(r => r.name)];
    if (list.length === 1) {
      results.innerHTML = `<p class="compare-empty">Nie wybrano jeszcze żadnego regionu. Kliknij nazwę województwa powyżej, aby dodać je do zestawienia (maksymalnie trzy).</p>`;
      return;
    }
    results.innerHTML = list.map(name => {
      const isPL = name === "Polska";
      const r = isPL ? { rate: DATA.POLAND_RATE, change: 0.2 } : DATA.regions.find(x => x.name === name);
      const diff = r.rate - DATA.POLAND_RATE;
      return `<div class="compare-item ${isPL ? "is-poland" : ""}">
        <div class="compare-item-top"><span>${name}</span><strong>${fmt(r.rate)}%</strong></div>
        <div class="compare-item-meta">
          <span>${isPL ? "średnia krajowa" : (diff === 0 ? "= Polska" : signed(diff) + " p.p. od Polski")}</span>
          <span>${isPL ? "—" : (r.change === 0 ? "bez zmian r/r" : signed(r.change) + " p.p. r/r")}</span>
        </div>
      </div>`;
    }).join("");
  }

  function toggleRegion(name) {
    if (selected.has(name)) selected.delete(name);
    else {
      if (selected.size >= MAX_SELECT) selected.delete([...selected][0]);
      selected.add(name);
    }
    renderPicker();
    renderComparison();
  }

  if (picker) {
    picker.addEventListener("click", e => {
      const btn = e.target.closest(".region-chip");
      if (!btn) return;
      const name = btn.dataset.region;
      if (!selected.has(name) && selected.size >= MAX_SELECT) {
        selected.delete([...selected][0]);
      }
      toggleRegion(name);
    });
    if (clearBtn) clearBtn.addEventListener("click", () => {
      selected.clear();
      renderPicker();
      renderComparison();
    });
    renderPicker();
    renderComparison();
  }

  function selectRegionFromChart(name) {
    if (!selected.has(name)) {
      if (selected.size >= MAX_SELECT) selected.delete([...selected][0]);
      selected.add(name);
    } else {
      selected.delete(name);
    }
    renderPicker();
    renderComparison();
    const card = document.querySelector(".compare-card");
    if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ---------- zawody: filtr branż, tabela, wyszukiwanie ---------- */
  const branchFilter = document.getElementById("branchFilter");
  const profBody = document.querySelector("#professionsTable tbody");
  const profSearch = document.getElementById("professionSearch");
  const profCount = document.getElementById("professionCount");
  let activeBranch = "all";

  function renderProfessions() {
    if (!profBody) return;
    const q = (profSearch?.value || "").toLowerCase().trim();
    const rows = DATA.deficit
      .filter(d => activeBranch === "all" || d.branch === activeBranch)
      .filter(d => !q || d.name.toLowerCase().includes(q) || DATA.branchLabels[d.branch].toLowerCase().includes(q))
      .sort((a, b) => b.counties - a.counties);

    profBody.innerHTML = rows.length
      ? rows.map(d => `<tr>
          <td>${d.name}</td>
          <td style="color:var(--muted);font-size:.72rem">${DATA.branchLabels[d.branch]}</td>
          <td class="num">${d.counties}</td>
          <td class="num" style="color:${d.change > 0 ? "var(--teal)" : d.change < 0 ? "var(--accent)" : "var(--muted)"}">${d.change === 0 ? "0" : signed(d.change)}</td>
        </tr>`).join("")
      : `<tr><td colspan="4" class="table-empty">Brak zawodów spełniających kryteria.</td></tr>`;

    if (profCount) profCount.textContent = rows.length + " " + plural(rows.length, "zawód", "zawody", "zawodów");
  }

  if (branchFilter) {
    branchFilter.addEventListener("click", e => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      branchFilter.querySelectorAll(".chip").forEach(c => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      activeBranch = chip.dataset.branch;
      renderProfessions();
      if (window.RynekCharts) window.RynekCharts.setDeficitBranch(activeBranch);
    });
  }

  if (profSearch) profSearch.addEventListener("input", renderProfessions);
  renderProfessions();

  function highlightProfession(name) {
    if (!profSearch) return;
    profSearch.value = name;
    activeBranch = "all";
    if (branchFilter) {
      branchFilter.querySelectorAll(".chip").forEach(c => c.classList.toggle("is-active", c.dataset.branch === "all"));
    }
    renderProfessions();
  }

  /* ---------- wsparcie: filtr grup ---------- */
  const supportFilter = document.getElementById("supportFilter");
  const supportGrid = document.getElementById("supportGrid");
  const supportCount = document.getElementById("supportCount");

  function applySupportFilter(group) {
    if (!supportGrid) return;
    let visible = 0;
    supportGrid.querySelectorAll(".support-card").forEach(card => {
      const groups = (card.dataset.groups || "").split(/\s+/);
      const show = group === "all" || groups.includes(group);
      card.classList.toggle("is-hidden", !show);
      if (show) visible++;
    });
    if (supportCount) supportCount.textContent = visible + " " + plural(visible, "forma wsparcia", "formy wsparcia", "form wsparcia");
  }

  if (supportFilter) {
    supportFilter.addEventListener("click", e => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      supportFilter.querySelectorAll(".chip").forEach(c => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      applySupportFilter(chip.dataset.group);
    });
    applySupportFilter("all");
  }

  /* ---------- listy kontrolne ---------- */
  const memoryStore = {};

  function storageGet(key, fallback) {
    return memoryStore[key] || fallback;
  }
  function storageSet(key, value) {
    memoryStore[key] = value;
  }

  document.querySelectorAll(".checklist").forEach(list => {
    const key = "rynek-check-" + (list.dataset.checklist || "x");
    const inputs = [...list.querySelectorAll('input[type="checkbox"]')];
    const saved = storageGet(key, {});
    inputs.forEach(inp => {
      if (saved[inp.dataset.step]) inp.checked = true;
      inp.addEventListener("change", () => {
        const state = {};
        inputs.forEach(i => { if (i.checked) state[i.dataset.step] = true; });
        storageSet(key, state);
        updateProgress(list);
      });
    });
    updateProgress(list);
  });

  function updateProgress(list) {
    const inputs = [...list.querySelectorAll('input[type="checkbox"]')];
    const done = inputs.filter(i => i.checked).length;
    const total = inputs.length;
    const mini = list.nextElementSibling;
    if (!mini || !mini.classList.contains("progress-mini")) return;
    const bar = mini.querySelector("span");
    const label = mini.querySelector("em");
    if (bar) bar.style.setProperty("--p", Math.round((done / total) * 100) + "%");
    if (label) label.textContent = done + " z " + total;
  }

  /* ---------- kopiowanie listu ---------- */
  const copyBtn = document.getElementById("copyLetter");
  const letter = document.getElementById("letterTemplate");
  if (copyBtn && letter) {
    copyBtn.addEventListener("click", async () => {
      const text = letter.innerText.replace(/\n{3,}/g, "\n\n").trim();
      const done = () => {
        const original = "Kopiuj tekst";
        copyBtn.textContent = "Skopiowano";
        setTimeout(() => { copyBtn.textContent = original; }, 2200);
      };
      try {
        await navigator.clipboard.writeText(text);
        done();
      } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (err) { copyBtn.textContent = "Zaznacz i skopiuj ręcznie"; }
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------- scenariusze ---------- */
  const tabs = [...document.querySelectorAll('.scenario-tabs [role="tab"]')];
  const panels = [...document.querySelectorAll(".scenario-panel")];

  function activateTab(tab) {
    tabs.forEach(t => {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(p => {
      const on = p.id === tab.getAttribute("aria-controls");
      p.classList.toggle("is-active", on);
      p.hidden = !on;
    });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const next = e.key === "ArrowRight" ? (i + 1) % tabs.length : (i - 1 + tabs.length) % tabs.length;
      tabs[next].focus();
      activateTab(tabs[next]);
    });
  });

  /* ---------- publiczne API ---------- */
  window.RynekApp = { selectRegionFromChart, highlightProfession };

  /* ---------- start wykresów ---------- */
  if (window.RynekCharts) window.RynekCharts.init();

})();
