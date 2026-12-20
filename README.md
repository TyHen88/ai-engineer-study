# AI Engineering Study Plan

An interactive 30-week AI Engineering study plan and progress tracker hosted on GitHub Pages.

- **Live Site:** https://tyhen88.github.io/ai-engineer-study/
- **Markdown Plan:** [STUDY_PLAN.md](./STUDY_PLAN.md)
- **Learning Log:** [LEARNING_LOG.md](./LEARNING_LOG.md)

## Features

- **All 8 Phases & 30 Weeks**: Full roadmap from Python & LLM foundations through Multi-Model Chat, RAG, Agents, MCP, Evals & Observability, Security/Deploy, and Enterprise Capstone.
- **Interactive Checkpoints & Progress Tracking**: Check off weekly goals, track per-phase and overall completion, and add per-week notes/eval scores (saved automatically in `localStorage`).
- **2-Hour Study Session Timer**: Built-in timer for the daily 4-block routine (15m plan, 75m build, 20m test/eval, 10m commit & log).
- **Daily Learning Log**: Record 3-line daily logs and export them directly as `LEARNING_LOG.md`.
- **Search, Filters, Backup & Dark/Light Mode**: Filter by status or keyword, export/import progress as JSON, and switch themes.

## Local Preview

Since this is a static site with zero build dependencies, you can preview it locally with Python:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## Enabling GitHub Pages

This repository includes `.github/workflows/pages.yml` to automatically deploy on every push to `main`.

To activate GitHub Pages on GitHub:
1. Go to **Settings → Pages** in your repository (`TyHen88/ai-engineer-study`).
2. Under **Build and deployment → Source**, select **GitHub Actions** (or **Deploy from a branch** → `main` / `/ (root)`).
3. Push to `main` (or trigger the **Deploy to GitHub Pages** workflow under the **Actions** tab).
4. Your site will be live at `https://tyhen88.github.io/ai-engineer-study/`.
