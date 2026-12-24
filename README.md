# 🎮 Spike Sprint

> *A poorly coded pixel runner*

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/shifulegend/spike-sprint/releases/tag/v1.0.0)
[![GitHub Stars](https://img.shields.io/github/stars/shifulegend/spike-sprint?style=social)](https://github.com/shifulegend/spike-sprint/stargazers)
[![Sponsor](https://img.shields.io/github/sponsors/shifulegend?label=Sponsor&logo=github&color=ea4aaa)](https://github.com/sponsors/shifulegend)

**A browser-based endless runner built with vanilla JavaScript and HTML5 Canvas — no dependencies, no install, no build step.**

<div align="center">

### 🕹️ [Play Now → shifulegend.github.io/spike-sprint](https://shifulegend.github.io/spike-sprint/)

![Spike Sprint gameplay demo](docs/screenshots/spike_sprint_demo.gif)

</div>

---

## Table of Contents

- [Features](#features)
- [Play It](#play-it)
- [Gameplay](#gameplay)
- [Screenshots](#screenshots)
- [Tech Notes](#tech-notes)
- [Repository Structure](#repository-structure)
- [Origin Story](#origin-story)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- ⚡ **Zero setup** — open `index.html` and play. No npm, no server, no build step
- 🎭 **Two modes** — play as the Villain runner, or as the Hero laying traps for an AI runner (four difficulty levels)
- 🎯 **Variable-height jump** — tap for a hop, hold to rise higher (up to ~160ms)
- 👾 **Enemies** — squash them for +100 score or dodge sideways
- 🕳️ **Pits** — gaps in the ground you must jump over
- 🌿 **Bushes** — get stuck and the barrel comes for you
- 🛢️ **Spiked barrel chaser** — always lurking, ends the run on precise spike-tip contact
- 📈 **Difficulty scaling** — speed ramps from 1× → 2× → 3× over 10 minutes
- 🏆 **Top 10 leaderboard** — per mode, saved in your browser, with a 6-character player name and replays you can **WATCH**
- 📱 **Fully responsive** — works on desktop and mobile
- 🔊 **Web Audio sounds** with mute toggle

---

## Play It

### 🌐 Browser (Instant)
👉 **[shifulegend.github.io/spike-sprint](https://shifulegend.github.io/spike-sprint/)** — no install required

### 💻 Local
```bash
git clone https://github.com/shifulegend/spike-sprint.git
cd spike-sprint
open index.html   # macOS
# or just drag index.html into any browser
```

### 📱 iPhone / iPad Shortcut
Download the [Spike Sprint iOS Shortcut](https://raw.githubusercontent.com/shifulegend/spike-sprint/main/shortcuts/Spike-Sprint.shortcut) to launch the game in Safari with one tap — no server or browser navigation needed. It embeds the game as a base64 `data:text/html` URL and opens it locally.

> **Note:** The Shortcut bundles a snapshot of the game at download time. Re-download after major updates to get the latest version.

---

## Gameplay

### Two Playable Modes
- **Play as Villain (Legacy Runner):** Run, jump (Tap / Click / Space), stomp Purple Heroes (`+100`), avoid pits, and outrun the spiked barrel for the highest **Score**.
- **Play as Hero (Village Defense):** Deploy **Pit** (`1`), **Bush** (`2`), and **Purple Hero** (`3`) traps on a shared speed-scaled cooldown (`MODES.hero.cooldownScale`, default `0.75`) to stop an embedded single-file **DQN RL Bot** (`[21, 64, 64, 5]` ReLU MLP) and keep **Havoc** as low as possible (**`VILLAGE SAVED!`**). Choose Easy, Normal, Hard or Insane; each keeps its own **MIN HAVOC**.

### Controls

| Control | Action |
|---|---|
| `Space` / Tap / Click | Jump (Villain mode) |
| Hold longer | Higher jump (rises while held, up to ~160ms; in Hero mode the runner keeps the older rule) |
| `1` / `2` / `3` | Drop a Pit / Bush / Purple Hero (Hero mode) |
| `Esc` or **EXIT** | Pause the run; exiting does not score it |

### Obstacles & Scoring

| Element | What it does |
|---|---|
| 👾 Enemy | Jump on top → **+100 score**. Sideways collision → game over |
| 🕳️ Pit | Fall in → instant game over |
| 🌿 Bush | Getting stuck triggers the barrel chaser |
| 🛢️ Spiked barrel | Surges when you're stuck. Game over when spike tip touches your left edge |

### Difficulty

Game speed scales automatically:

```
0–5 min   →   speeds up smoothly from 1× to 2×
5–10 min  →   speeds up smoothly from 2× to 3×
10+ min   →   3× speed (max)
```

Score accrues proportionally to speed — the longer you survive, the faster the points.

---

## Screenshots

| Branded Start Screen | Gameplay |
|---|---|
| ![Branded start screen](docs/screenshots/00_branded_start_screen.png) | ![Gameplay running](docs/screenshots/02_gameplay_running.png) |

| Bush & Enemy | Jumping |
|---|---|
| ![Bush and enemy](docs/screenshots/03_bush_and_enemy.png) | ![Jumping](docs/screenshots/04_jumping.png) |

| Barrel Chase | Game Over with High Score |
|---|---|
| ![Barrel chase](docs/screenshots/05_barrel_chase.png) | ![Game over high score](docs/screenshots/06_game_over_highscore.png) |

| Spike Nearing Contact | Exact Spike-Touch Game Over |
|---|---|
| ![Barrel spike near touch](docs/screenshots/07_barrel_near_touch.png) | ![Barrel spike touch game over](docs/screenshots/08_barrel_touch_gameover.png) |

---

## Tech Notes

- **Single file** — the entire game is `index.html`. Pure HTML/CSS/JavaScript, zero external dependencies. It is built from `src/` by `node scripts/build.js`
- **HTML5 Canvas 2D API** — all sprites (player, enemy, barrel, bush) are procedurally drawn shapes, no external assets
- **Physics** — simple gravity + variable-height jump via hold-duration sampling
- **2× world zoom** — canvas scale transform gives a closer, more immersive view
- **Responsive** — canvas resizes to the browser window on load and resize
- **Web Audio API** — synthesized sound effects, cross-browser (Safari dummy-unlock pattern included)
- **Tests** — zero-dependency Node suites in `tests/` (for example `node tests/run_v2_6_regressions.js`), run locally

---

## Repository Structure

| Path | Purpose |
|------|---------|
| `index.html` | The complete game — open this to play (built output) |
| `src/` | Source for `index.html`: page template, simulation, replay and storage modules |
| `scripts/build.js` | Inlines `src/` into `index.html` |
| `tests/` | Node test suites, snapshots and evidence logs |
| `docs/screenshots/` | Gameplay screenshots referenced in this README |
| `shortcuts/` | iOS Shortcut to launch the game locally in Safari |
| `docs/ai/` | Project memory (architecture, decisions, mistakes log) |
| `docs/SETUP.md` | First-time contributor setup guide |
| `.github/` | Issue and PR templates, Copilot instructions, Dependabot config |
| `.claude/`, `.agents/`, `gemini/` | Cross-tool AI agent instructions |

> This repo was bootstrapped from [golden-template](https://github.com/shifulegend/golden-template) and follows its documentation-first, AI-agent-friendly conventions.

---

## Origin Story

I was on a flight — no wifi, phone at 80%, and no in-flight entertainment system to save me. After landing, I said no more. A few days later, this game existed. It runs 100% offline (naturally), so next time you're stuck somewhere with no signal, you can be productively bored too.

---

## Contributing

Contributions are welcome! Whether it's a bug report, a new game mechanic, or a visual improvement.

- 📖 Read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines
- 🐛 [Report a bug](https://github.com/shifulegend/spike-sprint/issues/new?template=bug_report.md)
- 💡 [Suggest a feature](https://github.com/shifulegend/spike-sprint/issues/new?template=feature_request.md)
- 📋 See [CHANGELOG.md](CHANGELOG.md) for what's changed

## Support Spike Sprint

Spike Sprint is free to play in the browser and MIT-licensed. Sponsorships fund new modes, gameplay fixes and keeping the game playable on phones and desktops.

- **Individuals:** [Sponsor on GitHub](https://github.com/sponsors/shifulegend) (monthly or one-time)
- **Teams & Companies:** Logo placement and maintenance sponsorship tiers are available on [GitHub Sponsors](https://github.com/sponsors/shifulegend).

---

## License

MIT — see [LICENSE](LICENSE). All game assets are original works created for this project.

