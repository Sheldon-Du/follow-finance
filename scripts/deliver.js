#!/usr/bin/env node

// ============================================================================
// Follow Finance - Optional Delivery Helper (Telegram / Email via Resend)
// ============================================================================
// Zero dependencies - uses Node 18+ built-in fetch.
//
// Usage:
//   node deliver.js --file /path/to/digest.txt
//   cat digest.txt | node deliver.js
// ============================================================================

import { readFile } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import { homedir } from "os";

const USER_DIR = join(homedir(), ".follow-finance");
const CONFIG_PATH = join(USER_DIR, "config.json");
const ENV_PATH = join(USER_DIR, ".env");

async function loadEnvFile(path) {
  if (!existsSync(path)) return {};
  const raw = await readFile(path, "utf-8");
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    env[k] = v;
  }
  return env;
}

async function readInput(args) {
  const fileIdx = args.indexOf("--file");
  if (fileIdx !== -1 && args[fileIdx + 1]) {
    return readFile(args[fileIdx + 1], "utf-8");
  }
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf-8");
}

function splitTelegramChunks(text, maxLen = 4000) {
  const chunks = [];
  let remaining = text.trim();
  while (remaining.length > maxLen) {
    let splitAt = remaining.lastIndexOf("\n\n", maxLen);
    if (splitAt < maxLen / 2) splitAt = remaining.lastIndexOf("\n", maxLen);
    if (splitAt < 1) splitAt = maxLen;
    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

async function sendTelegram(text, token, chatId) {
  const chunks = splitTelegramChunks(text);
  for (const chunk of chunks) {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: chunk,
        disable_web_page_preview: true
      })
    });
    if (!res.ok) {
      throw new Error(`Telegram API ${res.status}: ${await res.text()}`);
    }
  }
}

async function sendResendEmail(text, apiKey, toEmail) {
  const today = new Date().toISOString().slice(0, 10);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: "Follow Finance <onboarding@resend.dev>",
      to: [toEmail],
      subject: `Follow Finance Digest - ${today}`,
      text
    })
  });
  if (!res.ok) {
    throw new Error(`Resend API ${res.status}: ${await res.text()}`);
  }
}

async function main() {
  const text = (await readInput(process.argv.slice(2))).trim();
  if (!text) {
    console.error("[follow-finance] Nothing to deliver.");
    process.exit(1);
  }

  let config = { delivery: { method: "stdout" } };
  if (existsSync(CONFIG_PATH)) {
    config = JSON.parse(await readFile(CONFIG_PATH, "utf-8"));
  }
  const fileEnv = await loadEnvFile(ENV_PATH);
  const method = config.delivery?.method || "stdout";

  if (method === "telegram") {
    const token = process.env.TELEGRAM_BOT_TOKEN || fileEnv.TELEGRAM_BOT_TOKEN;
    const chatId = config.delivery?.chatId;
    if (!token || !chatId) {
      throw new Error("Telegram delivery requires TELEGRAM_BOT_TOKEN and delivery.chatId.");
    }
    await sendTelegram(text, token, chatId);
    console.error("[follow-finance] Delivered via Telegram.");
  } else if (method === "email") {
    const apiKey = process.env.RESEND_API_KEY || fileEnv.RESEND_API_KEY;
    const email = config.delivery?.email;
    if (!apiKey || !email) {
      throw new Error("Email delivery requires RESEND_API_KEY and delivery.email.");
    }
    await sendResendEmail(text, apiKey, email);
    console.error("[follow-finance] Delivered via Resend email.");
  } else {
    process.stdout.write(text + "\n");
  }
}

main().catch((err) => {
  console.error(`[follow-finance] deliver failed: ${err.message}`);
  process.exit(1);
});
