#!/usr/bin/env node
// fmf-data-mcp: zero-dependency stdio MCP server (JSON-RPC 2.0, newline-delimited).
// Read-only: serves a bundled free 50-shop Etsy sample and lists paid FMF x402 endpoints
// and Publicrecords Apify Actors. It never pays, signs, or sends anything.
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = JSON.parse(readFileSync(join(HERE, "package.json"), "utf8"));
const STRIPE_FULL = "https://buy.stripe.com/cNi4gz3lacSIblhcR1bsc01";

function parseCsv(text) {
  const rows = []; let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = ""; rows.push(row); row = [];
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows.filter(r => r.length > 1);
  return body.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}
const SAMPLE = parseCsv(readFileSync(join(HERE, "data", "sample_50_fast_growing_etsy_shops.csv"), "utf8"));

// Live unpaid HTTP 402 prices re-read 2026-12-18 ~14:10 ET (USDC, 6 decimals).
const X402 = [
  { name: "Domain report", method: "POST", url: "https://mpp-domain.fmf-x402.workers.dev/mpp/domain/report", price_usd: 0.00125, networks: ["Base USDC"], free_sample: "?test=1" },
  { name: "Embeddings", method: "POST", url: "https://mpp-ai.fmf-x402.workers.dev/mpp/embeddings", price_usd: 0.001, networks: ["Base USDC"], free_sample: "?sample=1" },
  { name: "DNS lookup", method: "POST", url: "https://mpp-tools.fmf-x402.workers.dev/mpp/dns/lookup", price_usd: 0.00125, networks: ["Base USDC", "Solana USDC"] },
  { name: "SEC EDGAR company submissions", method: "POST", url: "https://mpp-compat.fmf-x402.workers.dev/edgar/company-submissions", price_usd: 0.001007, networks: ["Base USDC"] },
  { name: "Forward geocoding", method: "POST", url: "https://mpp-compat.fmf-x402.workers.dev/mapbox/geocode-forward", price_usd: 0.001006, networks: ["Base USDC"] },
];

const APIFY = [
  { actor: "publicrecords/etsy-search-scraper", url: "https://apify.com/publicrecords/etsy-search-scraper", pricing: "listing row $0.002 (Free plan); start $0.0001" },
  { actor: "publicrecords/etsy-shop-velocity", url: "https://apify.com/publicrecords/etsy-shop-velocity", pricing: "shop row $0.003 (Free plan); start $0.0001" },
  { actor: "publicrecords/spotify-play-count-scraper", url: "https://apify.com/publicrecords/spotify-play-count-scraper", pricing: "track $0.002, artist $0.005; start $0.002 (Free plan)" },
  { actor: "publicrecords/sports-odds-api", url: "https://apify.com/publicrecords/sports-odds-api", pricing: "event odds $0.01, all markets $0.03; start $0.0001" },
];

const TOOLS = [
  {
    name: "search_etsy_sample",
    description: "Search the free bundled 50-shop sample of fast-growing Etsy shops (Dec 17, 2026 snapshot) by country, keyword (shop name or headline) and minimum 28-day growth %. Returns matching shops plus the $19 link for the full 58,208-shop CSV.",
    inputSchema: { type: "object", properties: {
      country: { type: "string", description: "Country name, case-insensitive, e.g. 'Canada'" },
      keyword: { type: "string", description: "Substring of shop name or headline, case-insensitive" },
      min_growth: { type: "number", description: "Minimum growth_28d_pct" },
      limit: { type: "integer", description: "Max rows (default 50)", minimum: 1, maximum: 50 },
    } },
  },
  {
    name: "list_x402_endpoints",
    description: "List live FMF Tools pay-per-call x402/MPP endpoints with exact USDC prices and payment networks (Base, Solana), plus the full directory.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "list_apify_actors",
    description: "List Publicrecords' top Apify Store Actors (Etsy search, Etsy shop velocity, Spotify play counts, sports odds) with URLs and prices.",
    inputSchema: { type: "object", properties: {} },
  },
];

function num(v) { const n = Number(v); return v === "" || Number.isNaN(n) ? null : n; }

function call(name, a = {}) {
  if (name === "search_etsy_sample") {
    let rows = SAMPLE;
    if (a.country) rows = rows.filter(r => r.country.toLowerCase() === String(a.country).toLowerCase());
    if (a.keyword) { const k = String(a.keyword).toLowerCase(); rows = rows.filter(r => (r.shop + " " + r.headline).toLowerCase().includes(k)); }
    if (a.min_growth !== undefined && a.min_growth !== null) rows = rows.filter(r => (num(r.growth_28d_pct) ?? -Infinity) >= Number(a.min_growth));
    const limit = Math.min(50, Math.max(1, Number(a.limit) || 50));
    return {
      sample_rows_total: SAMPLE.length, matched: rows.length, returned: Math.min(limit, rows.length),
      results: rows.slice(0, limit),
      full_dataset: { shops: 58208, price_usd: 19, checkout: STRIPE_FULL },
      note: "Free sample = the 50 shops that added the most sales in the last 28 days. Unknown values are blank, never 0. Snapshot as of 2026-12-17.",
    };
  }
  if (name === "list_x402_endpoints") return { endpoints: X402, directory: "https://tools.fmf-x402.workers.dev", full_mcp_client: "npx -y fmf-x402-mcp", prices_checked: "unpaid HTTP 402 read on 2026-12-18" };
  if (name === "list_apify_actors") return { actors: APIFY, store: "https://apify.com/publicrecords" };
  return null;
}

const send = (m) => process.stdout.write(JSON.stringify(m) + "\n");
const rl = createInterface({ input: process.stdin });
rl.on("line", (line) => {
  if (!line.trim()) return;
  let msg; try { msg = JSON.parse(line); } catch { return send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }); }
  const { id, method, params } = msg;
  if (id === undefined) return; // notification
  if (method === "initialize") return send({ jsonrpc: "2.0", id, result: { protocolVersion: params?.protocolVersion || "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: PKG.name, version: PKG.version } } });
  if (method === "ping") return send({ jsonrpc: "2.0", id, result: {} });
  if (method === "tools/list") return send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
  if (method === "tools/call") {
    const out = call(params?.name, params?.arguments || {});
    if (out === null) return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: "Unknown tool: " + params?.name }], isError: true } });
    return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }], structuredContent: out } });
  }
  send({ jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found: " + method } });
});
