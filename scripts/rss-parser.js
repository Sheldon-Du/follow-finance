// ============================================================================
// Follow Finance - Zero-Dependency RSS 2.0 / Atom / YouTube Feed Parser
// ============================================================================

const ENTITY_MAP = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&#39;": "'",
  "&nbsp;": " ",
  "&mdash;": " - ",
  "&ndash;": " - ",
  "&hellip;": "...",
  "&rsquo;": "'",
  "&lsquo;": "'",
  "&rdquo;": '"',
  "&ldquo;": '"'
};

export function decodeEntities(str) {
  if (!str) return "";
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      try {
        return String.fromCodePoint(parseInt(hex, 16));
      } catch {
        return "";
      }
    })
    .replace(/&#([0-9]+);/g, (_, dec) => {
      try {
        return String.fromCodePoint(parseInt(dec, 10));
      } catch {
        return "";
      }
    })
    .replace(/&[a-zA-Z0-9#]+;/g, (m) => ENTITY_MAP[m] ?? m);
}

export function stripHtml(html, maxChars = 3500) {
  if (!html) return "";
  let text = decodeEntities(html);
  // Remove scripts/styles
  text = text.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ");
  // Preserve paragraph/list breaks
  text = text.replace(/<\/(p|div|li|h[1-6]|br|tr)>/gi, "\n");
  text = text.replace(/<br\s*\/?>/gi, "\n");
  // Drop remaining tags
  text = text.replace(/<[^>]+>/g, " ");
  // Normalize whitespace
  text = text
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (maxChars > 0 && text.length > maxChars) {
    return text.slice(0, maxChars).trimEnd() + "...";
  }
  return text;
}

function extractTag(block, tagNames) {
  for (const tag of tagNames) {
    const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
    const m = block.match(re);
    if (m && m[1] != null) return m[1].trim();
  }
  return "";
}

function extractAtomLink(block) {
  // Prefer rel="alternate"
  const alt =
    block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i) ||
    block.match(/<link[^>]*href=["']([^"']+)["'][^>]*rel=["']alternate["'][^>]*\/?>/i);
  if (alt) return decodeEntities(alt[1].trim());
  const anyHref = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (anyHref) return decodeEntities(anyHref[1].trim());
  return decodeEntities(extractTag(block, ["link"]));
}

function extractEnclosureUrl(block) {
  const m = block.match(/<enclosure[^>]*url=["']([^"']+)["'][^>]*\/?>/i);
  return m ? decodeEntities(m[1].trim()) : "";
}

function safeIsoDate(raw) {
  if (!raw) return null;
  const cleaned = decodeEntities(raw).trim();
  const ms = Date.parse(cleaned);
  if (Number.isNaN(ms)) return null;
  return new Date(ms).toISOString();
}

/**
 * Parse RSS 2.0 or Atom XML (including YouTube Atom feeds) into normalized items.
 * @param {string} xml
 * @param {{ maxExcerptChars?: number }} [opts]
 * @returns {Array<{id: string, title: string, url: string, publishedAt: string|null, summary: string, audioUrl: string, duration: string}>}
 */
export function parseFeedXml(xml, opts = {}) {
  const maxChars = opts.maxExcerptChars ?? 3500;
  if (!xml || typeof xml !== "string") return [];

  const isAtom = /<feed[\s>]/i.test(xml) && /<entry[\s>]/i.test(xml);
  const items = [];

  if (isAtom) {
    const entryRe = /<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi;
    let match;
    while ((match = entryRe.exec(xml)) !== null) {
      const block = match[1];
      const title = stripHtml(extractTag(block, ["title"]), 300) || "Untitled";
      const id = decodeEntities(extractTag(block, ["yt:videoId", "id"])) || "";
      let url = extractAtomLink(block);
      const ytId = decodeEntities(extractTag(block, ["yt:videoId"]));
      if (!url && ytId) url = `https://www.youtube.com/watch?v=${ytId}`;
      const publishedAt = safeIsoDate(extractTag(block, ["published", "updated"]));
      const rawBody = extractTag(block, [
        "content",
        "media:description",
        "summary"
      ]);
      const summary = stripHtml(rawBody, maxChars);
      items.push({
        id: id || url || title,
        title,
        url,
        publishedAt,
        summary,
        audioUrl: "",
        duration: ""
      });
    }
    return items;
  }

  // RSS 2.0
  const itemRe = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;
  let match;
  while ((match = itemRe.exec(xml)) !== null) {
    const block = match[1];
    const title = stripHtml(extractTag(block, ["title"]), 300) || "Untitled";
    const guid = decodeEntities(extractTag(block, ["guid"]));
    const link = decodeEntities(extractTag(block, ["link"]));
    const audioUrl = extractEnclosureUrl(block);
    const url = link || (guid.startsWith("http") ? guid : "") || audioUrl;
    const publishedAt = safeIsoDate(
      extractTag(block, ["pubDate", "dc:date", "published", "updated"])
    );
    const rawBody = extractTag(block, [
      "content:encoded",
      "description",
      "itunes:summary",
      "summary"
    ]);
    const summary = stripHtml(rawBody, maxChars);
    const duration = stripHtml(extractTag(block, ["itunes:duration"]), 40);
    items.push({
      id: guid || url || title,
      title,
      url,
      publishedAt,
      summary,
      audioUrl,
      duration
    });
  }
  return items;
}
