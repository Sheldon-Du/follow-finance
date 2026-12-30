**English** | [简体中文](README.zh-CN.md)

# Follow Finance

**Follow Analysts & Practitioners, Not Doomer Influencers.**

An open-source [Agent Skill](https://github.com/agentskills/agentskills) that monitors high-signal macroeconomists, institutional strategists, finance newsletters, podcasts, YouTube video essays, and FinTwit practitioners (global + Chinese), and remixes their latest work into sharp, scannable digests.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/Node.js-%3E%3D18-339933.svg)](https://nodejs.org)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-brightgreen.svg)](scripts/package.json)
[![Agent Skills Standard](https://img.shields.io/badge/Agent_Skills-Open_Standard-blueviolet.svg)](https://github.com/agentskills/agentskills)

Inspired by [zarazhangrui/follow-builders](https://github.com/zarazhangrui/follow-builders).

---

## Why Follow Finance?

Financial social media is flooded with engagement bait - weekly "everything is crashing" thumbnails, unverified stock picks, and recycled headlines. **Follow Finance** applies a practitioner-first filter:

- **Zero npm dependencies, zero API keys required** for newsletters, podcasts, and YouTube channels (powered by Node.js 18+ built-in `fetch` and a clean RSS 2.0 / Atom / YouTube parser).
- **Dual-mode freshness:** Pulls daily pre-generated feeds from GitHub Actions, OR fetches live RSS/Atom feeds directly on your machine with `--live`.
- **Global + Chinese coverage:** Filter effortlessly between `all`, `global` (Wall Street & macro), and `cn` (Chinese macro & investing podcasts/YouTube).
- **Bilingual native:** Outputs in English, Simplified Chinese, or item-by-item interleaved bilingual briefings.
- **Anti-hallucination by design:** Deterministic scripts fetch and normalize every source into one JSON blob; the agent only remixes verified excerpts and verbatim URLs.

---

## Curated Sources (35 Verified Sources)

### Newsletters & Macro Research (7 Live RSS/Atom Feeds)

| Publication | Author / Role | Focus |
|---|---|---|
| [Apricitas Economics](https://www.apricitas.io) | Joseph Politano | US labor market, inflation, industrial policy & macro data charts |
| [Chartbook](https://adamtooze.substack.com) | Adam Tooze (Columbia Univ.) | Economic history, sovereign debt & geopolitics |
| [Doomberg](https://doomberg.substack.com) | Doomberg | Energy, commodities, agriculture & macro systems |
| [The Overshoot](https://theovershoot.co) | Matthew C. Klein | Global trade balances, capital flows & macro accounting |
| [The Macro Compass](https://themacrocompass.substack.com) | Alfonso Peccatiello | Central bank liquidity, bond markets & cross-asset allocation |
| [A Wealth of Common Sense](https://awealthofcommonsense.com) | Ben Carlson (Ritholtz Wealth) | Market history, asset allocation & investor behavior |
| [Musings on Markets](https://aswathdamodaran.blogspot.com) | Aswath Damodaran (NYU Stern) | Equity risk premiums, corporate valuation & earnings breakdowns |

### Podcasts (11 Live RSS Feeds - 7 Global + 4 Chinese)

| Show | Hosts | Region | Focus |
|---|---|---|---|
| **Odd Lots** | Joe Weisenthal & Tracy Alloway (Bloomberg) | Global | Market plumbing, Fed policy, commodities & niche macro |
| **Acquired** | Ben Gilbert & David Rosenthal | Global | Deep company playbooks & business history |
| **Macro Musings** | David Beckworth (Mercatus Center) | Global | Monetary policy, central banking & macro theory |
| **Macro Voices** | Erik Townsend | Global | Institutional macro & commodities interviews |
| **Animal Spirits** | Ben Carlson & Michael Batnick | Global | Markets, wealth management & behavioral finance |
| **The Compound and Friends** | Josh Brown & Michael Batnick | Global | Weekly Wall Street roundtable |
| **The Real Eisman Playbook** | Steve Eisman | Global | Equities, macro & market structure |
| **声动早咖啡** | 声动活泼 | CN | Daily Chinese business, tech & macro briefing |
| **商业就是这样** | 声动活泼 / 第一财经 | CN | Deep dives into companies, industries & macro trends |
| **Gooaye 股癌** | 谢孟恭 (Gooaye) | CN | US equities, semiconductors & global market commentary |
| **游庭皓的财经皓角** | 游庭皓 | CN | Daily global macro cycles, rates & cross-asset analysis |

### YouTube Video Essays (5 Live Atom Feeds)

| Channel | Host | Region | Focus |
|---|---|---|---|
| [Patrick Boyle On Finance](https://www.youtube.com/@PBoyle) | Patrick Boyle | Global | Quantitative markets, financial history & macro breakdowns |
| [Ben Felix](https://www.youtube.com/@BenFelixCSI) | Ben Felix (PWL Capital) | Global | Evidence-based investing & academic finance literature |
| [The Plain Bagel](https://www.youtube.com/@ThePlainBagel) | Richard Coffin, CFA | Global | Objective financial literacy & market mechanics |
| [小Lin说](https://www.youtube.com/channel/UCilwQlk62k1z7aUEZPOB6yw) | Lindsay | CN | Accessible global macroeconomics & financial event analysis |
| [美投讲美股](https://www.youtube.com/channel/UCBUH38E0ngqvmTqdchWunwQ) | 美投君 | CN | US equities, earnings & macro research |

### FinTwit / X Analysts (12 Curated Handles)

Tracked automatically when `X_BEARER_TOKEN` is configured in GitHub Actions or local environment (gracefully skipped otherwise without affecting RSS/Podcast/YouTube feeds):

`matt_levine` (Matt Levine) · `thestalwart` (Joe Weisenthal) · `tracyalloway` (Tracy Alloway) · `MacroAlf` (Alfonso Peccatiello) · `LynAldenContact` (Lyn Alden) · `ClaudiaSahm` (Claudia Sahm) · `AswathDamodaran` (Aswath Damodaran) · `adam_tooze` (Adam Tooze) · `DoombergT` (Doomberg) · `PatrickEBoyle` (Patrick Boyle) · `benjaminwfelix` (Ben Felix) · `GlobalMktInvestor` (Global Markets Investor)

---

## Quick Start

### 1. Install into your AI Agent

Works with **Claude Code**, **Orca**, **OpenClaw**, **Codex**, **Cursor**, **OpenCode**, and any Agent Skills-compatible host:

```bash
# Cross-agent standard path (Codex, Copilot CLI, OpenCode, Amp)
git clone https://github.com/Sheldon-Du/follow-finance.git ~/.agents/skills/follow-finance

# Claude Code
git clone https://github.com/Sheldon-Du/follow-finance.git ~/.claude/skills/follow-finance

# Orca bot
git clone https://github.com/Sheldon-Du/follow-finance.git ~/.orca/bots/<your-bot>/skills/follow-finance
```

No `npm install` needed - requires **Node.js 18+** only.

### 2. Run in your agent

Invoke `/finance` or say:

> *"Set up follow-finance and give me today's bilingual finance digest."*

### 3. Or test the CLI directly

```bash
# Fetch from central GitHub feeds (falls back to live RSS automatically)
node scripts/prepare-digest.js

# Force live keyless RSS/Atom fetch for the last 14 days
node scripts/prepare-digest.js --live --days=14

# Filter to global English or Chinese sources only
node scripts/prepare-digest.js --live --region=global
node scripts/prepare-digest.js --live --region=cn
```

---

## Customization

- **Add your own RSS/Podcast/YouTube/X sources:** Create `~/.follow-finance/custom-sources.json` using the same structure as `config/default-sources.json`. It is merged automatically in `--live` mode.
- **Customize summary tone or length:** Copy any prompt from `prompts/` into `~/.follow-finance/prompts/` and edit it. Local custom prompts override bundled defaults.
- **Optional X/Twitter feed in your fork:** Add `X_BEARER_TOKEN` to your fork's GitHub Actions repository secrets and `.github/workflows/generate-feed.yml` will automatically include FinTwit posts in `feed-x.json`.
- **Optional Telegram / Email delivery:** Configure `delivery.method` in `~/.follow-finance/config.json` and put `TELEGRAM_BOT_TOKEN` or `RESEND_API_KEY` in `~/.follow-finance/.env`, then pipe digest text to `node scripts/deliver.js`.

---

## Architecture

```text
follow-finance/
├── SKILL.md                          # Agent Skills entry point & workflow contract
├── config/
│   ├── default-sources.json          # 35 live-verified finance sources
│   └── config-schema.json            # ~/.follow-finance/config.json schema
├── prompts/                          # Customizable remix & bilingual translation prompts
├── scripts/
│   ├── rss-parser.js                 # Zero-dependency RSS 2.0 / Atom / YouTube parser
│   ├── generate-feed.js              # Central & local feed generator with deduplication
│   ├── prepare-digest.js             # Deterministic JSON bundler for LLM remixing
│   └── deliver.js                    # Zero-dependency Telegram & Resend delivery helper
├── .github/workflows/
│   └── generate-feed.yml             # Daily automated feed refresh (22:00 UTC)
├── feed-blogs.json                   # Pre-generated newsletter/blog snapshot
├── feed-podcasts.json                # Pre-generated podcast snapshot
├── feed-youtube.json                 # Pre-generated YouTube snapshot
└── feed-x.json                       # Pre-generated FinTwit snapshot (when X token set)
```

---

## License

[MIT](LICENSE)
