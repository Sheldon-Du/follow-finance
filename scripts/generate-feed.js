#!/usr/bin/env node

// ============================================================================
// Follow Finance - Central & Local Feed Generator (Zero Dependencies)
// ============================================================================
// Fetches live finance newsletters/blogs, podcasts, YouTube channels, and
// (optionally, if X_BEARER_TOKEN is set) FinTwit posts, publishing:
//   - feed-blogs.json
//   - feed-podcasts.json
//   - feed-youtube.json
//   - feed-x.json
//   - state-feed.json (deduplication across scheduled GitHub Actions runs)
//
// Usage:
//   node generate-feed.js [--blogs-only | --podcasts-only | --youtube-only | --tweets-only] [--no-dedup] [--days=14]
// ============================================================================

import { readFile, writeFile } from "fs/promises";
import { existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { parseFeedXml } from "./rss-parser.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = join(__dirname, "..");

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const DEFAULT_BLOG_LOOKBACK_DAYS = 14;
const DEFAULT_PODCAST_LOOKBACK_DAYS = 14;
const DEFAULT_YOUTUBE_LOOKBACK_DAYS = 14;
const DEFAULT_TWEET_LOOKBACK_HOURS = 48;
const MAX_ITEMS_PER_SOURCE = 2;
const FETCH_TIMEOUT_MS = 12000;

export async function fetchText(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8"
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS)
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }
  return res.text();
}

export async function loadDefaultSources(customSourcesPath = null) {
  const basePath = join(REPO_ROOT, "config", "default-sources.json");
  const sources = JSON.parse(await readFile(basePath, "utf-8"));
  if (customSourcesPath && existsSync(customSourcesPath)) {
    try {
      const custom = JSON.parse(await readFile(customSourcesPath, "utf-8"));
      for (const key of ["blogs", "podcasts", "youtube", "x_accounts"]) {
        if (Array.isArray(custom[key])) {
          sources[key] = [...(sources[key] || []), ...custom[key]];
        }
      }
    } catch {
      // Ignore malformed custom sources file; caller can surface separately
    }
  }
  return sources;
}

function isWithinDays(isoDate, days) {
  if (!isoDate) return false;
  const ageMs = Date.now() - Date.parse(isoDate);
  return ageMs >= -24 * 3600 * 1000 && ageMs <= days * 24 * 3600 * 1000;
}

export async function fetchBlogs(blogSources, { lookbackDays = DEFAULT_BLOG_LOOKBACK_DAYS, seen = null } = {}) {
  const results = [];
  const errors = [];

  await Promise.all(
    blogSources.map(async (src) => {
      try {
        const xml = await fetchText(src.rssUrl);
        const parsed = parseFeedXml(xml, { maxExcerptChars: 3500 });
        const recent = parsed
          .filter((item) => item.url && isWithinDays(item.publishedAt, lookbackDays))
          .filter((item) => !(seen && seen[item.id]))
          .slice(0, MAX_ITEMS_PER_SOURCE);

        for (const item of recent) {
          results.push({
            source: "blog",
            name: src.name,
            author: src.author || src.name,
            role: src.role || "",
            region: src.region || "global",
            category: src.category || "finance",
            id: item.id,
            title: item.title,
            url: item.url,
            publishedAt: item.publishedAt,
            content: item.summary
          });
        }
      } catch (err) {
        errors.push(`${src.name}: ${err.message}`);
      }
    })
  );

  results.sort((a, b) => Date.parse(b.publishedAt || 0) - Date.parse(a.publishedAt || 0));
  return { blogs: results, errors };
}

export async function fetchPodcasts(podcastSources, { lookbackDays = DEFAULT_PODCAST_LOOKBACK_DAYS, seen = null } = {}) {
  const results = [];
  const errors = [];

  await Promise.all(
    podcastSources.map(async (src) => {
      try {
        const xml = await fetchText(src.rssUrl);
        const parsed = parseFeedXml(xml, { maxExcerptChars: 3000 });
        const recent = parsed
          .filter((item) => (item.url || src.url) && isWithinDays(item.publishedAt, lookbackDays))
          .filter((item) => !(seen && seen[item.id]))
          .slice(0, MAX_ITEMS_PER_SOURCE);

        for (const item of recent) {
          results.push({
            source: "podcast",
            name: src.name,
            hosts: src.hosts || "",
            region: src.region || "global",
            category: src.category || "finance",
            guid: item.id,
            title: item.title,
            url: item.url || src.url,
            audioUrl: item.audioUrl || "",
            duration: item.duration || "",
            publishedAt: item.publishedAt,
            showNotes: item.summary
          });
        }
      } catch (err) {
        errors.push(`${src.name}: ${err.message}`);
      }
    })
  );

  results.sort((a, b) => Date.parse(b.publishedAt || 0) - Date.parse(a.publishedAt || 0));
  return { podcasts: results, errors };
}

export async function fetchYouTube(youtubeSources, { lookbackDays = DEFAULT_YOUTUBE_LOOKBACK_DAYS, seen = null } = {}) {
  const results = [];
  const errors = [];

  await Promise.all(
    youtubeSources.map(async (src) => {
      try {
        const xml = await fetchText(src.rssUrl);
        const parsed = parseFeedXml(xml, { maxExcerptChars: 2000 });
        const recent = parsed
          .filter((item) => item.url && isWithinDays(item.publishedAt, lookbackDays))
          .filter((item) => !(seen && seen[item.id]))
          .slice(0, MAX_ITEMS_PER_SOURCE);

        for (const item of recent) {
          results.push({
            source: "youtube",
            name: src.name,
            host: src.host || src.name,
            role: src.role || "",
            region: src.region || "global",
            category: src.category || "finance",
            videoId: item.id,
            title: item.title,
            url: item.url,
            publishedAt: item.publishedAt,
            description: item.summary
          });
        }
      } catch (err) {
        errors.push(`${src.name}: ${err.message}`);
      }
    })
  );

  results.sort((a, b) => Date.parse(b.publishedAt || 0) - Date.parse(a.publishedAt || 0));
  return { youtube: results, errors };
}

export async function fetchXAccounts(xAccounts, { bearerToken = process.env.X_BEARER_TOKEN, lookbackHours = DEFAULT_TWEET_LOOKBACK_HOURS, seen = null } = {}) {
  if (!bearerToken) {
    return {
      x: [],
      errors: [],
      note: "X_BEARER_TOKEN not set; skipping X API fetch (RSS blogs, podcasts, and YouTube still run keyless)."
    };
  }

  const results = [];
  const errors = [];
  const headers = { Authorization: `Bearer ${bearerToken}` };
  const startTime = new Date(Date.now() - lookbackHours * 3600 * 1000).toISOString();

  // Batch user lookups in chunks of 10
  const usersByHandle = new Map();
  for (let i = 0; i < xAccounts.length; i += 10) {
    const chunk = xAccounts.slice(i, i + 10);
    const usernames = chunk.map((a) => a.handle).join(",");
    try {
      const res = await fetch(
        `https://api.x.com/2/users/by?usernames=${encodeURIComponent(usernames)}&user.fields=description,name,username`,
        { headers, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) }
      );
      if (!res.ok) {
        errors.push(`X user lookup batch failed: HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      for (const u of data.data || []) {
        usersByHandle.set(u.username.toLowerCase(), u);
      }
    } catch (err) {
      errors.push(`X user lookup failed: ${err.message}`);
    }
  }

  for (const acct of xAccounts) {
    const user = usersByHandle.get(acct.handle.toLowerCase());
    if (!user) continue;
    try {
      const res = await fetch(
        `https://api.x.com/2/users/${user.id}/tweets?max_results=5&exclude=retweets,replies&start_time=${encodeURIComponent(startTime)}&tweet.fields=created_at,public_metrics`,
        { headers, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) }
      );
      if (!res.ok) {
        errors.push(`X tweets @${acct.handle}: HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      const tweets = (data.data || [])
        .filter((t) => !(seen && seen[t.id]))
        .slice(0, 3)
        .map((t) => ({
          id: t.id,
          text: t.text,
          createdAt: t.created_at,
          url: `https://x.com/${user.username}/status/${t.id}`,
          likes: t.public_metrics?.like_count ?? 0,
          reposts: t.public_metrics?.retweet_count ?? 0
        }));

      if (tweets.length > 0) {
        results.push({
          name: acct.name,
          handle: user.username,
          role: acct.role || "",
          bio: user.description || acct.role || "",
          region: acct.region || "global",
          tweets
        });
      }
    } catch (err) {
      errors.push(`X tweets @${acct.handle}: ${err.message}`);
    }
  }

  return { x: results, errors };
}

async function loadState(statePath) {
  if (!existsSync(statePath)) {
    return { seenBlogs: {}, seenPodcasts: {}, seenYouTube: {}, seenTweets: {} };
  }
  try {
    const raw = JSON.parse(await readFile(statePath, "utf-8"));
    return {
      seenBlogs: raw.seenBlogs || {},
      seenPodcasts: raw.seenPodcasts || {},
      seenYouTube: raw.seenYouTube || {},
      seenTweets: raw.seenTweets || {}
    };
  } catch {
    return { seenBlogs: {}, seenPodcasts: {}, seenYouTube: {}, seenTweets: {} };
  }
}

function pruneState(state, retentionDays = 30) {
  const cutoff = Date.now() - retentionDays * 24 * 3600 * 1000;
  for (const bucket of Object.values(state)) {
    for (const [k, ts] of Object.entries(bucket)) {
      if (ts < cutoff) delete bucket[k];
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const blogsOnly = args.includes("--blogs-only");
  const podcastsOnly = args.includes("--podcasts-only");
  const youtubeOnly = args.includes("--youtube-only");
  const tweetsOnly = args.includes("--tweets-only");
  const noDedup = args.includes("--no-dedup");
  const daysArg = args.find((a) => a.startsWith("--days="));
  const lookbackDays = daysArg ? Math.max(1, parseInt(daysArg.split("=")[1], 10) || 14) : 14;
  const runAll = !blogsOnly && !podcastsOnly && !youtubeOnly && !tweetsOnly;

  const sources = await loadDefaultSources();
  const statePath = join(REPO_ROOT, "state-feed.json");
  const state = noDedup ? { seenBlogs: {}, seenPodcasts: {}, seenYouTube: {}, seenTweets: {} } : await loadState(statePath);
  const now = Date.now();
  const generatedAt = new Date(now).toISOString();

  if (runAll || blogsOnly) {
    const { blogs, errors } = await fetchBlogs(sources.blogs, { lookbackDays, seen: noDedup ? null : state.seenBlogs });
    for (const b of blogs) state.seenBlogs[b.id] = now;
    await writeFile(
      join(REPO_ROOT, "feed-blogs.json"),
      JSON.stringify({ generatedAt, lookbackDays, blogs, errors }, null, 2) + "\n",
      "utf-8"
    );
    console.error(`[follow-finance] blogs: ${blogs.length} items (${errors.length} errors)`);
  }

  if (runAll || podcastsOnly) {
    const { podcasts, errors } = await fetchPodcasts(sources.podcasts, { lookbackDays, seen: noDedup ? null : state.seenPodcasts });
    for (const p of podcasts) state.seenPodcasts[p.guid] = now;
    await writeFile(
      join(REPO_ROOT, "feed-podcasts.json"),
      JSON.stringify({ generatedAt, lookbackDays, podcasts, errors }, null, 2) + "\n",
      "utf-8"
    );
    console.error(`[follow-finance] podcasts: ${podcasts.length} items (${errors.length} errors)`);
  }

  if (runAll || youtubeOnly) {
    const { youtube, errors } = await fetchYouTube(sources.youtube, { lookbackDays, seen: noDedup ? null : state.seenYouTube });
    for (const y of youtube) state.seenYouTube[y.videoId] = now;
    await writeFile(
      join(REPO_ROOT, "feed-youtube.json"),
      JSON.stringify({ generatedAt, lookbackDays, youtube, errors }, null, 2) + "\n",
      "utf-8"
    );
    console.error(`[follow-finance] youtube: ${youtube.length} items (${errors.length} errors)`);
  }

  if (runAll || tweetsOnly) {
    const { x, errors, note } = await fetchXAccounts(sources.x_accounts, { seen: noDedup ? null : state.seenTweets });
    for (const a of x) {
      for (const t of a.tweets) state.seenTweets[t.id] = now;
    }
    const payload = { generatedAt, x, errors };
    if (note) payload.note = note;
    await writeFile(
      join(REPO_ROOT, "feed-x.json"),
      JSON.stringify(payload, null, 2) + "\n",
      "utf-8"
    );
    console.error(`[follow-finance] x: ${x.length} accounts (${errors.length} errors)${note ? " - " + note : ""}`);
  }

  if (!noDedup) {
    pruneState(state);
    await writeFile(statePath, JSON.stringify(state, null, 2) + "\n", "utf-8");
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((err) => {
    console.error(`[follow-finance] fatal: ${err.message}`);
    process.exit(1);
  });
}
