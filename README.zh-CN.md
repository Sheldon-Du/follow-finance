[English](README.md) | **简体中文**

# Follow Finance

**只跟一线分析师与实战派，不跟焦虑流量网红。**

这是一个遵循 [Agent Skills](https://github.com/agentskills/agentskills) 开放标准的开源财经情报 Skill：自动追踪全球与中文领域最具媒体影响力与信噪比的宏观经济学家、华尔街专栏、头部财经播客、YouTube 硬核频道及 FinTwit 分析师，将其最新内容提炼为清晰可读的中文、英文或中英双语简报。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/Node.js-%3E%3D18-339933.svg)](https://nodejs.org)
[![零依赖](https://img.shields.io/badge/Dependencies-0-brightgreen.svg)](scripts/package.json)
[![Agent Skills 标准](https://img.shields.io/badge/Agent_Skills-Open_Standard-blueviolet.svg)](https://github.com/agentskills/agentskills)

设计思路借鉴并致敬 [zarazhangrui/follow-builders](https://github.com/zarazhangrui/follow-builders)。

---

## 为什么做 Follow Finance？

财经自媒体天然充斥着“每周喊崩盘”的标题党和缺乏验证的荐股内容。**Follow Finance** 坚持“信噪比优先”的筛选原则：

- **零外部依赖、免 API Key 开箱即用**：基于 Node.js 18+ 原生 `fetch` 与自研轻量 RSS 2.0 / Atom / YouTube 解析器，无需 `npm install`，无需配置任何密钥即可实时抓取全部专栏、播客与 YouTube 信源。
- **双模式更新**：默认拉取 GitHub Actions 每日自动生成的中心化 Feed，也支持 `--live` 参数直接在本地直连各官方 RSS 实时抓取。
- **全球 + 中文双视野**：支持按 `all`（全部）、`global`（华尔街与全球宏观）或 `cn`（中文财经播客与视频）一键过滤。
- **原生中英双语对照**：支持纯中文、纯英文或逐条中英对照输出，专业金融术语保留行业习惯表达。
- **防幻觉确定性管线**：所有抓取、去重与时间窗口过滤均由脚本确定性完成，输出统一 JSON；Agent 仅基于真实摘要与原始链接进行提炼，无链接绝不编造。

---

## 内置精选信源（共 35 个，全部经实测连通）

### 宏观研究与财经专栏（7 个实测 RSS / Atom 源）

| 专栏 / 博客 | 作者与背景 | 核心关注方向 |
|---|---|---|
| [Apricitas Economics](https://www.apricitas.io) | Joseph Politano | 美国就业、通胀、产业政策与高频宏观数据图表 |
| [Chartbook](https://adamtooze.substack.com) | Adam Tooze（哥伦比亚大学经济史学家） | 金融史、主权债与全球地缘政治联动 |
| [Doomberg](https://doomberg.substack.com) | Doomberg（前能源高管研究团队） | 能源、大宗商品、农业化工与宏观系统分析 |
| [The Overshoot](https://theovershoot.co) | Matthew C. Klein | 全球贸易失衡、跨境资本流动与宏观账本 |
| [The Macro Compass](https://themacrocompass.substack.com) | Alfonso Peccatiello（前 200 亿美元固收基金负责人） | 央行资产负债表、流动性、债市与大类资产配置 |
| [A Wealth of Common Sense](https://awealthofcommonsense.com) | Ben Carlson（Ritholtz Wealth） | 长期市场历史数据、资产配置与行为金融 |
| [Musings on Markets](https://aswathdamodaran.blogspot.com) | Aswath Damodaran（纽约大学“估值教父”） | 股权风险溢价、公司估值框架与财报拆解 |

### 头部财经播客（11 个实测 RSS 源：7 档全球 + 4 档中文）

| 节目名称 | 主持人 / 出品方 | 区域 | 核心特色 |
|---|---|---|---|
| **Odd Lots** | Joe Weisenthal & Tracy Alloway（彭博） | Global | 华尔街/FinTwit 黄金标准，深挖美联储、债市管道与大宗商品 |
| **Acquired** | Ben Gilbert & David Rosenthal | Global | 顶级企业商业史与护城河深度拆解 |
| **Macro Musings** | David Beckworth（Mercatus Center） | Global | 货币政策、央行机制与硬核宏观经济学对谈 |
| **Macro Voices** | Erik Townsend | Global | 面向宏观对冲基金与商品交易员的深度长访谈 |
| **Animal Spirits** | Ben Carlson & Michael Batnick | Global | 美股动态、投资心理与财富管理常识 |
| **The Compound and Friends** | Josh Brown & Michael Batnick | Global | 华尔街财富管理实战派周度圆桌 |
| **The Real Eisman Playbook** | Steve Eisman（《大空头》原型） | Global | 美股核心交易逻辑与行业格局复盘 |
| **声动早咖啡** | 声动活泼 | CN | 头部日更商业、科技与全球财经晨间简报 |
| **商业就是这样** | 声动活泼 / 第一财经 | CN | 深度拆解商业公司、产业链与宏观趋势 |
| **Gooaye 股癌** | 谢孟恭（Gooaye） | CN | 华语高人气美股、半导体与全球市场实战评论 |
| **游庭皓的财经皓角** | 游庭皓 | CN | 日更全球宏观周期、利率与大类资产逻辑拆解 |

### YouTube 财经硬核频道（5 个实测 Atom 源）

| 频道 | 主理人 | 区域 | 内容方向 |
|---|---|---|---|
| [Patrick Boyle On Finance](https://www.youtube.com/@PBoyle) | Patrick Boyle（前对冲基金经理/教授） | Global | 量化视角、金融危机与宏观数据冷幽默拆解 |
| [Ben Felix](https://www.youtube.com/@BenFelixCSI) | Ben Felix（PWL Capital 投资经理） | Global | 循证投资、因子模型与学术金融论文解读 |
| [The Plain Bagel](https://www.youtube.com/@ThePlainBagel) | Richard Coffin（CFA） | Global | 理性金融科普与市场机制剖析 |
| [小Lin说](https://www.youtube.com/channel/UCilwQlk62k1z7aUEZPOB6yw) | 小Lin说 | CN | 高穿透力的全球宏观经济与金融事件拆解 |
| [美投讲美股](https://www.youtube.com/channel/UCBUH38E0ngqvmTqdchWunwQ) | 美投君 | CN | 美股财报、宏观趋势与投资复盘 |

### FinTwit / X 精选名单（12 个分析师账号）

在 GitHub Actions 或本地环境变量配置 `X_BEARER_TOKEN` 后自动启用；未配置时自动静默跳过，完全不影响专栏、播客和 YouTube 抓取：

`matt_levine`（Matt Levine）· `thestalwart`（Joe Weisenthal）· `tracyalloway`（Tracy Alloway）· `MacroAlf`（Alfonso Peccatiello）· `LynAldenContact`（Lyn Alden）· `ClaudiaSahm`（Claudia Sahm）· `AswathDamodaran`（Aswath Damodaran）· `adam_tooze`（Adam Tooze）· `DoombergT`（Doomberg）· `PatrickEBoyle`（Patrick Boyle）· `benjaminwfelix`（Ben Felix）· `GlobalMktInvestor`（Global Markets Investor）

---

## 快速上手

### 1. 安装到你的 AI Agent

兼容 **Claude Code**、**Orca**、**OpenClaw**、**Codex**、**Cursor**、**OpenCode** 等所有支持 Agent Skills 标准的客户端：

```bash
# 通用跨 Agent 目录（Codex / Copilot CLI / OpenCode / Amp）
git clone https://github.com/Sheldon-Du/follow-finance.git ~/.agents/skills/follow-finance

# Claude Code
git clone https://github.com/Sheldon-Du/follow-finance.git ~/.claude/skills/follow-finance

# Orca Bot
git clone https://github.com/Sheldon-Du/follow-finance.git ~/.orca/bots/<你的bot>/skills/follow-finance
```

无需 `npm install`，本机只需 **Node.js 18+**。

### 2. 在对话中使用

输入 `/finance`，或直接说：

> “帮我配置一下 follow-finance，并生成今天的中英双语财经简报。”

### 3. 命令行直接调试

```bash
# 优先拉取中心化 Feed（若无则自动回退到本地直连 RSS）
node scripts/prepare-digest.js

# 强制本地实时免 Key 抓取近 14 天更新
node scripts/prepare-digest.js --live --days=14

# 仅看海外宏观或仅看中文财经
node scripts/prepare-digest.js --live --region=global
node scripts/prepare-digest.js --live --region=cn
```

---

## 个性化定制

- **追加你自己的信源**：新建 `~/.follow-finance/custom-sources.json`（结构与 `config/default-sources.json` 一致），使用 `--live` 时会自动合并，不会污染仓库。
- **调整摘要风格与篇幅**：将 `prompts/` 下的任意文件复制到 `~/.follow-finance/prompts/` 修改即可，本地自定义 Prompt 优先级高于内置默认版本。
- **Fork 后开启 X (Twitter) 抓取**：在你 Fork 的仓库 Settings -> Secrets 中添加 `X_BEARER_TOKEN`，`.github/workflows/generate-feed.yml` 会每天自动更新 `feed-x.json`。
- **可选 Telegram / 邮件推送**：在 `~/.follow-finance/config.json` 配置 `delivery.method`，并将 `TELEGRAM_BOT_TOKEN` 或 `RESEND_API_KEY` 写入 `~/.follow-finance/.env`，即可配合 `node scripts/deliver.js` 自动推送。

---

## 项目结构

```text
follow-finance/
├── SKILL.md                          # Agent Skills 入口规范与执行协议
├── config/
│   ├── default-sources.json          # 35 个实测可用的财经信源清单
│   └── config-schema.json            # ~/.follow-finance/config.json 配置规范
├── prompts/                          # 可自定义的提炼与双语翻译 Prompt
├── scripts/
│   ├── rss-parser.js                 # 零依赖 RSS 2.0 / Atom / YouTube 解析器
│   ├── generate-feed.js              # 中心化与本地 Feed 生成器（含去重）
│   ├── prepare-digest.js             # 确定性 JSON 打包器
│   └── deliver.js                    # 零依赖 Telegram / Resend 推送脚本
├── .github/workflows/
│   └── generate-feed.yml             # 每日定时更新工作流（UTC 22:00）
├── feed-blogs.json                   # 预生成的专栏/Newsletter 快照
├── feed-podcasts.json                # 预生成的播客快照
├── feed-youtube.json                 # 预生成的 YouTube 快照
└── feed-x.json                       # 预生成的 FinTwit 快照（配置 X token 后填充）
```

---

## 开源协议

[MIT](LICENSE)
