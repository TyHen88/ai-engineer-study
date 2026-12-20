(() => {
  const DATA = window.STUDY_PLAN_DATA;
  const STORAGE_KEY = "ai-engineer-study-plan-v1";

  const defaultState = () => ({
    checks: {},
    completedWeeks: {},
    notes: {},
    logs: [],
    collapsedWeeks: {},
    theme: "dark"
  });

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  let activeFilter = "all";
  let searchQuery = "";

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  // Safely render inline markdown: [label](url) and `code`
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderInline(text) {
    if (!text) return "";
    let safe = escapeHtml(text);
    safe = safe.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) => {
      return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    });
    safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
    return safe;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function getAllWeeks() {
    return DATA.phases.flatMap((p) => p.weeks);
  }

  function getCurrentWeekNumber() {
    const weeks = getAllWeeks();
    const firstOpen = weeks.find((w) => !state.completedWeeks[w.number]);
    return firstOpen ? firstOpen.number : weeks[weeks.length - 1].number;
  }

  // Theme
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const sun = document.getElementById("themeIconSun");
    const moon = document.getElementById("themeIconMoon");
    if (state.theme === "dark") {
      sun.style.display = "block";
      moon.style.display = "none";
    } else {
      sun.style.display = "none";
      moon.style.display = "block";
    }
  }

  // Render static guide sections
  function renderGuideSections() {
    const howToUseEl = document.getElementById("howToUseBody");
    howToUseEl.innerHTML = `
      <p>${renderInline(DATA.intro.summary)}</p>
      <div class="callout">${renderInline(DATA.intro.whyPython)}</div>
      <div class="guide-grid">
        <div class="guide-panel">
          <h4>A normal week</h4>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Day</th><th>What you do</th></tr></thead>
              <tbody>
                ${DATA.normalWeek.map((r) => `<tr><td><strong>${escapeHtml(r.day)}</strong></td><td>${renderInline(r.task)}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
        <div class="guide-panel">
          <h4>A normal 2-hour session</h4>
          <ol class="rules-list">
            ${DATA.sessionBlocks.map((b) => `<li><strong>${b.minutes} minutes:</strong> ${renderInline(b.detail)}</li>`).join("")}
          </ol>
          <button id="inlineStartTimerBtn" class="btn btn-primary" style="margin-top:12px">Open 2-Hour Session Timer</button>
        </div>
      </div>
      <div class="guide-panel">
        <h4>Rules</h4>
        <ul class="rules-list">
          ${DATA.rules.map((r) => `<li>${renderInline(r)}</li>`).join("")}
        </ul>
      </div>
    `;

    document.getElementById("inlineStartTimerBtn").addEventListener("click", () => openModal("timerModal"));

    const overviewEl = document.getElementById("overviewBody");
    overviewEl.innerHTML = `
      <p style="margin-top:0;color:var(--text-soft)">The plan has 8 phases. Each phase covers roadmap modules and ends with a finished portfolio project you can show.</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Phase</th>
              <th>Weeks</th>
              <th>Modules</th>
              <th>Portfolio project</th>
              <th>What you can show at the end</th>
            </tr>
          </thead>
          <tbody>
            ${DATA.phases.map((p) => `
              <tr>
                <td><a href="#phase-${p.id}"><strong>${p.id}. ${escapeHtml(p.shortTitle)}</strong></a></td>
                <td>${escapeHtml(p.weeksLabel.replace("Weeks ", ""))}</td>
                <td><code>${escapeHtml(p.modules)}</code></td>
                <td>${escapeHtml(p.project)}</td>
                <td>${escapeHtml(p.deliverable)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    const evalsEl = document.getElementById("evalsGuideBody");
    evalsEl.innerHTML = `
      <p style="color:var(--text-soft)">${renderInline(DATA.evalsFromDayOne.intro)}</p>
      <ol class="rules-list" style="margin-bottom:16px">
        ${DATA.evalsFromDayOne.steps.map((s) => `<li>${renderInline(s)}</li>`).join("")}
      </ol>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Project</th><th>Eval starts</th><th>First eval set</th><th>Grows to</th></tr>
          </thead>
          <tbody>
            ${DATA.evalsFromDayOne.table.map((r) => `
              <tr>
                <td><strong>${escapeHtml(r.project)}</strong></td>
                <td>${escapeHtml(r.starts)}</td>
                <td>${escapeHtml(r.firstSet)}</td>
                <td>${escapeHtml(r.growsTo)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    const doneEl = document.getElementById("doneRuleBody");
    doneEl.innerHTML = `
      <p style="color:var(--text-soft)">${renderInline(DATA.doneRule.logRule)}</p>
      <div class="callout">${renderInline(DATA.doneRule.definitionOfDone)}</div>
      <button id="inlineOpenLogBtn" class="btn btn-secondary">Open Learning Log</button>
    `;
    document.getElementById("inlineOpenLogBtn").addEventListener("click", () => openModal("logModal"));

    document.getElementById("sourceAttribution").textContent = `Source: ${DATA.meta.source}`;
  }

  // Render Phases & Weeks
  function matchesFilters(week, phase) {
    const isDone = !!state.completedWeeks[week.number];
    if (activeFilter === "completed" && !isDone) return false;
    if (activeFilter === "remaining" && isDone) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const haystack = [
        `week ${week.number}`,
        week.title,
        week.topic || "",
        week.read || "",
        week.build || "",
        (week.buildList || []).join(" "),
        week.eval || "",
        (week.checkpoints || []).join(" "),
        phase.title,
        phase.project
      ].join(" ").toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  }

  function renderPhases() {
    const container = document.getElementById("phasesContainer");
    const currentWeekNum = getCurrentWeekNumber();
    let visibleWeeksCount = 0;

    const html = DATA.phases.map((phase) => {
      const matchingWeeks = phase.weeks.filter((w) => matchesFilters(w, phase));
      if (matchingWeeks.length === 0) return "";
      visibleWeeksCount += matchingWeeks.length;

      const doneInPhase = phase.weeks.filter((w) => state.completedWeeks[w.number]).length;
      const pct = Math.round((doneInPhase / phase.weeks.length) * 100);

      const weeksHtml = matchingWeeks.map((week) => {
        const isDone = !!state.completedWeeks[week.number];
        const isCurrent = week.number === currentWeekNum && !isDone;
        const isCollapsed = !!state.collapsedWeeks[week.number];
        const noteVal = state.notes[week.number] || "";

        const buildListHtml = week.buildList
          ? `<ol>${week.buildList.map((item) => `<li>${renderInline(item)}</li>`).join("")}</ol>`
          : "";

        const checkpointsHtml = week.checkpoints.map((cp, idx) => {
          const key = `w${week.number}-${idx}`;
          const checked = !!state.checks[key];
          return `
            <label class="checkpoint-item ${checked ? "checked" : ""}">
              <input type="checkbox" data-check-key="${key}" data-week="${week.number}" ${checked ? "checked" : ""} />
              <span>${renderInline(cp)}</span>
            </label>
          `;
        }).join("");

        return `
          <article id="week-${week.number}" class="week-card ${isDone ? "is-done" : ""} ${isCurrent ? "is-current" : ""} ${isCollapsed ? "collapsed" : ""}">
            <div class="week-header" data-toggle-week="${week.number}">
              <div class="week-header-left">
                <span class="week-num">W${String(week.number).padStart(2, "0")}</span>
                <h4 class="week-title">Week ${week.number}: ${escapeHtml(week.title)}</h4>
                ${isCurrent ? `<span class="current-pill">Current</span>` : ""}
              </div>
              <div class="week-header-right">
                <button type="button" class="week-done-btn" data-complete-week="${week.number}">
                  ${isDone ? "✓ Completed" : "Mark Done"}
                </button>
                <svg class="week-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
              </div>
            </div>
            <div class="week-body">
              ${week.topic ? `<div class="week-field"><span class="week-field-label">Topic:</span>${renderInline(week.topic)}</div>` : ""}
              ${week.read ? `<div class="week-field"><span class="week-field-label">Read:</span>${renderInline(week.read)}</div>` : ""}
              ${week.build ? `<div class="week-field"><span class="week-field-label">Build:</span>${renderInline(week.build)}${buildListHtml}</div>` : ""}
              ${week.eval ? `<div class="week-field"><span class="week-field-label">${escapeHtml(week.evalLabel || "Eval")}:</span>${renderInline(week.eval)}</div>` : ""}
              <div class="checkpoints-box">
                <div class="checkpoints-title">Week ${week.number} Checkpoints</div>
                ${checkpointsHtml}
              </div>
              <div class="week-notes-row">
                <input
                  type="text"
                  class="week-note-input"
                  data-note-week="${week.number}"
                  value="${escapeHtml(noteVal)}"
                  placeholder="Add personal note or eval score for Week ${week.number} (auto-saved)..."
                />
              </div>
            </div>
          </article>
        `;
      }).join("");

      return `
        <section id="phase-${phase.id}" class="phase-section">
          <div class="phase-header">
            <div>
              <div class="phase-meta-row">
                <span class="phase-badge" style="background:${phase.color}">Phase ${phase.id}</span>
                <span class="phase-tag">${escapeHtml(phase.weeksLabel)}</span>
                <span class="phase-tag">Modules ${escapeHtml(phase.modules)}</span>
                <span class="phase-tag">${escapeHtml(phase.project)}</span>
              </div>
              <h3 class="phase-title">${escapeHtml(phase.title)}</h3>
              <p class="phase-desc">${escapeHtml(phase.description)}</p>
            </div>
            <div class="phase-progress-wrap">
              <div class="phase-progress-text">${doneInPhase} / ${phase.weeks.length} weeks (${pct}%)</div>
              <div class="progress-bar-track" style="margin-bottom:0">
                <div class="progress-bar-fill" style="width:${pct}%;background:${phase.color}"></div>
              </div>
            </div>
          </div>
          ${weeksHtml}
        </section>
      `;
    }).join("");

    container.innerHTML = html;
    document.getElementById("emptyState").style.display = visibleWeeksCount === 0 ? "block" : "none";
  }

  // Update Progress & Sidebar
  function updateProgressUI() {
    const allWeeks = getAllWeeks();
    const totalWeeks = allWeeks.length;
    const completedWeeksCount = allWeeks.filter((w) => state.completedWeeks[w.number]).length;

    let totalChecks = 0;
    let doneChecks = 0;
    allWeeks.forEach((w) => {
      w.checkpoints.forEach((_, idx) => {
        totalChecks += 1;
        if (state.checks[`w${w.number}-${idx}`]) doneChecks += 1;
      });
    });

    const completedPhasesCount = DATA.phases.filter((p) =>
      p.weeks.every((w) => state.completedWeeks[w.number])
    ).length;

    const pct = totalChecks > 0 ? Math.round((doneChecks / totalChecks) * 100) : 0;

    document.getElementById("sidebarPercent").textContent = `${pct}%`;
    document.getElementById("sidebarProgressBar").style.width = `${pct}%`;
    document.getElementById("sidebarWeeksStat").textContent = `${completedWeeksCount} / ${totalWeeks} weeks`;
    document.getElementById("sidebarChecksStat").textContent = `${doneChecks} / ${totalChecks} checks`;

    document.getElementById("statWeeks").textContent = `${completedWeeksCount}/${totalWeeks}`;
    document.getElementById("statChecks").textContent = `${doneChecks}/${totalChecks}`;
    document.getElementById("statPhases").textContent = `${completedPhasesCount}/${DATA.phases.length}`;

    const sidebarPhasesEl = document.getElementById("sidebarPhases");
    sidebarPhasesEl.innerHTML = DATA.phases.map((p) => {
      const done = p.weeks.filter((w) => state.completedWeeks[w.number]).length;
      const allDone = done === p.weeks.length;
      return `
        <a href="#phase-${p.id}" class="nav-item" data-close-sidebar="true">
          <span class="nav-phase-left">
            <span class="phase-dot" style="background:${p.color}"></span>
            <span class="nav-phase-name">${p.id}. ${escapeHtml(p.shortTitle)}</span>
          </span>
          <span class="nav-count ${allDone ? "done" : ""}">${done}/${p.weeks.length}</span>
        </a>
      `;
    }).join("");
  }

  function refreshAll() {
    renderPhases();
    updateProgressUI();
  }

  // Event delegation for weeks container
  document.getElementById("phasesContainer").addEventListener("click", (e) => {
    const completeBtn = e.target.closest("[data-complete-week]");
    if (completeBtn) {
      e.stopPropagation();
      const weekNum = Number(completeBtn.dataset.completeWeek);
      const week = getAllWeeks().find((w) => w.number === weekNum);
      const nextDone = !state.completedWeeks[weekNum];
      state.completedWeeks[weekNum] = nextDone;
      if (week) {
        week.checkpoints.forEach((_, idx) => {
          state.checks[`w${weekNum}-${idx}`] = nextDone;
        });
      }
      saveState();
      refreshAll();
      showToast(nextDone ? `Week ${weekNum} marked completed!` : `Week ${weekNum} reopened`);
      return;
    }

    const header = e.target.closest("[data-toggle-week]");
    if (header) {
      const weekNum = Number(header.dataset.toggleWeek);
      state.collapsedWeeks[weekNum] = !state.collapsedWeeks[weekNum];
      saveState();
      header.closest(".week-card").classList.toggle("collapsed");
    }
  });

  document.getElementById("phasesContainer").addEventListener("change", (e) => {
    const cb = e.target.closest("input[data-check-key]");
    if (!cb) return;
    const key = cb.dataset.checkKey;
    const weekNum = Number(cb.dataset.week);
    state.checks[key] = cb.checked;

    const week = getAllWeeks().find((w) => w.number === weekNum);
    if (week) {
      const allChecked = week.checkpoints.every((_, idx) => !!state.checks[`w${weekNum}-${idx}`]);
      state.completedWeeks[weekNum] = allChecked;
    }
    saveState();
    refreshAll();
  });

  document.getElementById("phasesContainer").addEventListener("input", (e) => {
    const input = e.target.closest("input[data-note-week]");
    if (!input) return;
    const weekNum = Number(input.dataset.noteWeek);
    state.notes[weekNum] = input.value;
    saveState();
  });

  // Guide section collapsibles
  document.querySelectorAll(".section-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      target.classList.toggle("collapsed", expanded);
    });
  });

  // Filters & Search
  document.querySelectorAll(".pill[data-filter]").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".pill[data-filter]").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeFilter = pill.dataset.filter;
      renderPhases();
    });
  });

  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderPhases();
  });

  document.getElementById("clearFiltersBtn").addEventListener("click", () => {
    searchQuery = "";
    activeFilter = "all";
    document.getElementById("searchInput").value = "";
    document.querySelectorAll(".pill[data-filter]").forEach((p) => {
      p.classList.toggle("active", p.dataset.filter === "all");
    });
    renderPhases();
  });

  document.getElementById("expandAllBtn").addEventListener("click", () => {
    state.collapsedWeeks = {};
    saveState();
    renderPhases();
  });

  document.getElementById("collapseAllBtn").addEventListener("click", () => {
    getAllWeeks().forEach((w) => { state.collapsedWeeks[w.number] = true; });
    saveState();
    renderPhases();
  });

  // Jump to current week
  document.getElementById("jumpCurrentWeekBtn").addEventListener("click", () => {
    const num = getCurrentWeekNumber();
    state.collapsedWeeks[num] = false;
    activeFilter = "all";
    searchQuery = "";
    document.getElementById("searchInput").value = "";
    document.querySelectorAll(".pill[data-filter]").forEach((p) => {
      p.classList.toggle("active", p.dataset.filter === "all");
    });
    saveState();
    renderPhases();
    closeMobileSidebar();
    const el = document.getElementById(`week-${num}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Mobile sidebar
  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  function closeMobileSidebar() {
    sidebar.classList.remove("open");
    sidebarBackdrop.classList.remove("open");
  }
  document.getElementById("menuToggle").addEventListener("click", () => {
    sidebar.classList.toggle("open");
    sidebarBackdrop.classList.toggle("open");
  });
  sidebarBackdrop.addEventListener("click", closeMobileSidebar);
  sidebar.addEventListener("click", (e) => {
    if (e.target.closest("a.nav-item")) closeMobileSidebar();
  });

  // Theme toggle
  document.getElementById("themeToggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });

  // Modals
  function openModal(id) {
    const el = document.getElementById(id);
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
  }
  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => closeModal(el.dataset.close));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal.open").forEach((m) => closeModal(m.id));
    }
  });

  document.getElementById("openTimerBtn").addEventListener("click", () => openModal("timerModal"));
  document.getElementById("openLogBtn").addEventListener("click", () => {
    renderLogEntries();
    openModal("logModal");
  });
  document.getElementById("openBackupBtn").addEventListener("click", () => openModal("backupModal"));

  // 2-Hour Session Timer
  let timerBlockIdx = 0;
  let timerSecondsLeft = DATA.sessionBlocks[0].minutes * 60;
  let timerInterval = null;

  function playChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // Audio unavailable
    }
  }

  function formatMMSS(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function renderTimer() {
    const blocksEl = document.getElementById("timerBlocks");
    blocksEl.innerHTML = DATA.sessionBlocks.map((b, i) => `
      <button type="button" class="timer-block-btn ${i === timerBlockIdx ? "active" : ""}" data-block-idx="${i}">
        <strong>${b.minutes}m</strong>
        <span>${escapeHtml(b.label)}</span>
      </button>
    `).join("");

    const block = DATA.sessionBlocks[timerBlockIdx];
    document.getElementById("timerCurrentLabel").textContent = `Block ${block.id} of 4: ${block.label}`;
    document.getElementById("timerDisplay").textContent = formatMMSS(timerSecondsLeft);
    document.getElementById("timerCurrentDetail").textContent = block.detail;
    document.getElementById("timerStartPause").textContent = timerInterval ? "Pause" : "Start";
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function selectTimerBlock(idx) {
    stopTimer();
    timerBlockIdx = idx % DATA.sessionBlocks.length;
    timerSecondsLeft = DATA.sessionBlocks[timerBlockIdx].minutes * 60;
    renderTimer();
  }

  document.getElementById("timerBlocks").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-block-idx]");
    if (btn) selectTimerBlock(Number(btn.dataset.blockIdx));
  });

  document.getElementById("timerStartPause").addEventListener("click", () => {
    if (timerInterval) {
      stopTimer();
    } else {
      timerInterval = setInterval(() => {
        if (timerSecondsLeft > 0) {
          timerSecondsLeft -= 1;
          document.getElementById("timerDisplay").textContent = formatMMSS(timerSecondsLeft);
        } else {
          playChime();
          showToast(`Finished Block ${timerBlockIdx + 1}!`);
          if (timerBlockIdx < DATA.sessionBlocks.length - 1) {
            selectTimerBlock(timerBlockIdx + 1);
          } else {
            stopTimer();
            renderTimer();
          }
        }
      }, 1000);
    }
    renderTimer();
  });

  document.getElementById("timerReset").addEventListener("click", () => selectTimerBlock(timerBlockIdx));
  document.getElementById("timerNext").addEventListener("click", () => selectTimerBlock(timerBlockIdx + 1));

  // Learning Log
  function initLogForm() {
    const dateInput = document.getElementById("logDate");
    dateInput.value = new Date().toISOString().slice(0, 10);

    const weekSelect = document.getElementById("logWeek");
    weekSelect.innerHTML = getAllWeeks()
      .map((w) => `<option value="${w.number}">Week ${w.number}: ${escapeHtml(w.title)}</option>`)
      .join("");
    weekSelect.value = String(getCurrentWeekNumber());
  }

  function renderLogEntries() {
    const list = document.getElementById("logEntriesList");
    if (!state.logs.length) {
      list.innerHTML = `<p style="text-align:center;color:var(--text-muted);font-size:0.86rem">No entries yet. Log your first 2-hour session above!</p>`;
      return;
    }
    list.innerHTML = state.logs.map((entry) => `
      <div class="log-entry-card">
        <div class="log-entry-head">
          <span>${escapeHtml(entry.date)} · Week ${entry.week}${entry.score ? ` · Eval: ${escapeHtml(entry.score)}` : ""}</span>
          <button type="button" class="btn-link" data-delete-log="${entry.id}">Delete</button>
        </div>
        <ul class="log-entry-lines">
          <li><strong>Learned:</strong> ${escapeHtml(entry.learned)}</li>
          <li><strong>Built:</strong> ${escapeHtml(entry.built)}</li>
          <li><strong>Unclear:</strong> ${escapeHtml(entry.unclear)}</li>
        </ul>
      </div>
    `).join("");
  }

  function buildLearningLogMarkdown() {
    const lines = [
      "# Learning Log",
      "",
      "> 3 lines after each session: what I learned, what I built, what is still unclear.",
      ""
    ];
    state.logs.forEach((e) => {
      const weekObj = getAllWeeks().find((w) => w.number === Number(e.week));
      const weekTitle = weekObj ? ` — ${weekObj.title}` : "";
      lines.push(`## ${e.date} (Week ${e.week}${weekTitle})`);
      lines.push(`- **Learned:** ${e.learned}`);
      lines.push(`- **Built:** ${e.built}`);
      lines.push(`- **Unclear:** ${e.unclear}`);
      if (e.score) lines.push(`- **Eval Score:** ${e.score}`);
      lines.push("");
    });
    return lines.join("\n");
  }

  document.getElementById("logForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const entry = {
      id: Date.now().toString(36),
      date: document.getElementById("logDate").value,
      week: Number(document.getElementById("logWeek").value),
      score: document.getElementById("logScore").value.trim(),
      learned: document.getElementById("logLearned").value.trim(),
      built: document.getElementById("logBuilt").value.trim(),
      unclear: document.getElementById("logUnclear").value.trim()
    };
    state.logs.unshift(entry);
    saveState();
    document.getElementById("logScore").value = "";
    document.getElementById("logLearned").value = "";
    document.getElementById("logBuilt").value = "";
    document.getElementById("logUnclear").value = "";
    renderLogEntries();
    showToast("Session added to Learning Log!");
  });

  document.getElementById("logEntriesList").addEventListener("click", (e) => {
    const delBtn = e.target.closest("[data-delete-log]");
    if (!delBtn) return;
    state.logs = state.logs.filter((l) => l.id !== delBtn.dataset.deleteLog);
    saveState();
    renderLogEntries();
    showToast("Entry deleted");
  });

  document.getElementById("copyLogMdBtn").addEventListener("click", async () => {
    const md = buildLearningLogMarkdown();
    try {
      await navigator.clipboard.writeText(md);
      showToast("Copied LEARNING_LOG.md to clipboard!");
    } catch {
      showToast("Could not copy — use Download instead");
    }
  });

  document.getElementById("downloadLogMdBtn").addEventListener("click", () => {
    const blob = new Blob([buildLearningLogMarkdown()], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "LEARNING_LOG.md";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded LEARNING_LOG.md");
  });

  // Backup / Restore
  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-study-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Progress backup downloaded!");
  });

  document.getElementById("importJsonInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        state = { ...defaultState(), ...parsed };
        saveState();
        applyTheme();
        refreshAll();
        closeModal("backupModal");
        showToast("Progress restored!");
      } catch {
        showToast("Invalid JSON backup file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  document.getElementById("resetProgressBtn").addEventListener("click", () => {
    if (!confirm("Reset all checkpoints, notes, and learning log entries?")) return;
    state = defaultState();
    saveState();
    applyTheme();
    refreshAll();
    closeModal("backupModal");
    showToast("All progress reset");
  });

  // Init
  applyTheme();
  renderGuideSections();
  renderTimer();
  initLogForm();
  refreshAll();
})();
