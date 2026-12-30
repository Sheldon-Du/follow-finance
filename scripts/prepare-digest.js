#!/usr/bin/env node

// ============================================================================
// Follow Finance - Prepare Digest (Zero Dependencies, Cross-Platform)
// ============================================================================
// Gathers everything the agent needs to produce a curated finance digest:
// - Reads user config (~/.follow-finance/config.json)
// - Loads central feeds from GitHub OR fetches live RSS/Atom feeds (--live)
// - Loads prompts with priority: user custom > local skill copy
// - Outputs a single UTF-8 JSON blob to stdout
//
// Usage:
//   node prepare-digest.js [--live] [--region=all|global|cn] [--days=14]
// ============================================================================

import { readFile } from "fs/promises";
import { existsSync } from "fs";
import { dirname, join } from "path";
import { homedir } from "os";
import { fileURLToPath } from "url";
import {
  loadDefaultSources,
  fetchBlogs,
  fetchPodcasts,
  fetchYouTube,
  fetchXAccounts
} from "./generate-feed.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = join(__dirname, "..");

const USER_DIR = join(homedir(), ".follow-finance");
const CONFIG_PATH = join(USER_DIR, "config.json");
const CUSTOM_SOURCES_PATH = join(USER_DIR, "custom-sources.json");

const REPO_RAW_BASE =
  process.env.FOLLOW_FINANCE_FEED_BASE ||
  "https://raw.githubusercontent.com/Sheldon-Du/follow-finance/main";

const PROMPT_FILES = [
  "digest-intro.md",
  "summarize-blogs.md",
  "summarize-podcasts.md",
  "summarize-tweets.md",
  "translate.md"
];

async function fetchJsonOrNull(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function readLocalJsonOrNull(filePath) {
  if (!existsSync(filePath)) return null;
  try {
    return JSON.parse(await readFile(filePath, "utf-8"));
  } catch {
    return null;
  }
}

function filterByRegion(items, region) {
  if (!region || region === "all") return items;
  return items.filter((item) => (item.region || "global") === region);
}

async function main() {
  const args = process.argv.slice(2);
  const forceLive = args.includes("--live");
  const regionArg = args.find((a) => a.startsWith("--region="));
  const daysArg = args.find((a) => a.startsWith("--days="));
  const lookbackDays = daysArg ? Math.max(1, parseInt(daysArg.split("=")[1], 10) || 14) : 14;

  const errors = [];

  // 1. Load user config
  let config = {
    language: "bilingual",
    region: "all",
    frequency: "daily",
    timezone: "Asia/Shanghai",
    delivery: { method: "stdout" }
  };
  if (existsSync(CONFIG_PATH)) {
    try {
      const saved = JSON.parse(await readFile(CONFIG_PATH, "utf-8"));
      config = { ...config, ...saved };
    } catch (err) {
      errors.push(`Could not read config: ${err.message}`);
    }
  }
  const region = regionArg ? regionArg.split("=")[1] : config.region || "all";

  // 2. Fetch feeds (live mode, or central GitHub feeds -> local cache -> live RSS fallback)
  let blogs = [];
  let podcasts = [];
  let youtube = [];
  let x = [];
  let feedMode = "central";
  let feedGeneratedAt = null;

  if (!forceLive) {
    const [remoteBlogs, remotePodcasts, remoteYouTube, remoteX] = await Promise.all([
      fetchJsonOrNull(`${REPO_RAW_BASE}/feed-blogs.json`),
      fetchJsonOrNull(`${REPO_RAW_BASE}/feed-podcasts.json`),
      fetchJsonOrNull(`${REPO_RAW_BASE}/feed-youtube.json`),
      fetchJsonOrNull(`${REPO_RAW_BASE}/feed-x.json`)
    ]);

    const hasRemote = Boolean(remoteBlogs || remotePodcasts || remoteYouTube || remoteX);
    if (hasRemote) {
      blogs = remoteBlogs?.blogs || [];
      podcasts = remotePodcasts?.podcasts || [];
      youtube = remoteYouTube?.youtube || [];
      x = remoteX?.x || [];
      feedGeneratedAt =
        remoteBlogs?.generatedAt ||
        remotePodcasts?.generatedAt ||
        remoteYouTube?.generatedAt ||
        remoteX?.generatedAt ||
        null;
    } else {
      // Try local repo snapshot if present before going live
      const [localBlogs, localPodcasts, localYouTube, localX] = await Promise.all([
        readLocalJsonOrNull(join(REPO_ROOT, "feed-blogs.json")),
        readLocalJsonOrNull(join(REPO_ROOT, "feed-podcasts.json")),
        readLocalJsonOrNull(join(REPO_ROOT, "feed-youtube.json")),
        readLocalJsonOrNull(join(REPO_ROOT, "feed-x.json"))
      ]);
      if (localBlogs || localPodcasts || localYouTube) {
        feedMode = "local-snapshot";
        blogs = localBlogs?.blogs || [];
        podcasts = localPodcasts?.podcasts || [];
        youtube = localYouTube?.youtube || [];
        x = localX?.x || [];
        feedGeneratedAt = localBlogs?.generatedAt || localPodcasts?.generatedAt || null;
      }
    }
  }

  // Fallback to live keyless RSS/Atom fetch if --live or central feeds yielded nothing
  const totalFromCache = blogs.length + podcasts.length + youtube.length + x.length;
  if (forceLive || totalFromCache === 0) {
    feedMode = "live";
    const sources = await loadDefaultSources(CUSTOM_SOURCES_PATH);
    const [bRes, pRes, yRes, xRes] = await Promise.all([
      fetchBlogs(filterByRegion(sources.blogs || [], region), { lookbackDays }),
      fetchPodcasts(filterByRegion(sources.podcasts || [], region), { lookbackDays }),
      fetchYouTube(filterByRegion(sources.youtube || [], region), { lookbackDays }),
      fetchXAccounts(filterByRegion(sources.x_accounts || [], region))
    ]);
    blogs = bRes.blogs;
    podcasts = pRes.podcasts;
    youtube = yRes.youtube;
    x = xRes.x;
    errors.push(...bRes.errors, ...pRes.errors, ...yRes.errors, ...xRes.errors);
    feedGeneratedAt = new Date().toISOString();
  } else {
    blogs = filterByRegion(blogs, region);
    podcasts = filterByRegion(podcasts, region);
    youtube = filterByRegion(youtube, region);
    x = filterByRegion(x, region);
  }

  // 3. Load prompts: user custom (~/.follow-finance/prompts/) > local skill copy
  const prompts = {};
  const localPromptsDir = join(REPO_ROOT, "prompts");
  const userPromptsDir = join(USER_DIR, "prompts");

  for (const filename of PROMPT_FILES) {
    const key = filename.replace(".md", "").replace(/-/g, "_");
    const userPath = join(userPromptsDir, filename);
    const localPath = join(localPromptsDir, filename);
    if (existsSync(userPath)) {
      prompts[key] = await readFile(userPath, "utf-8");
    } else if (existsSync(localPath)) {
      prompts[key] = await readFile(localPath, "utf-8");
    } else {
      errors.push(`Missing prompt: ${filename}`);
    }
  }

  // 4. Emit single JSON payload
  const output = {
    status: "ok",
    feedMode,
    generatedAt: new Date().toISOString(),
    feedGeneratedAt,
    config: {
      language: config.language || "bilingual",
      region,
      frequency: config.frequency || "daily",
      timezone: config.timezone || "Asia/Shanghai",
      delivery: config.delivery || { method: "stdout" }
    },
    x,
    blogs,
    podcasts,
    youtube,
    prompts,
    stats: {
      xAnalysts: x.length,
      totalTweets: x.reduce((sum, a) => sum + (a.tweets?.length || 0), 0),
      blogPosts: blogs.length,
      podcastEpisodes: podcasts.length,
      youtubeVideos: youtube.length
    },
    errors
  };

  process.stdout.write(JSON.stringify(output, null, 2) + "\n");
}

main().catch((err) => {
  console.error(`[follow-finance] prepare-digest failed: ${err.message}`);
  process.exit(1);
});
