# fmf-data-mcp

Free MCP server (stdio) from **Etsy Pulse / Publicrecords Data**: query a free 50-shop sample of fast-growing Etsy shops, and discover live pay-per-call x402 endpoints and Apify Actors. Zero dependencies, read-only: it never pays, signs, or sends anything.

Not affiliated with Etsy, Inc.

## Setup (one line)

```bash
npx -y fmf-data-mcp
```

**Cursor** (`~/.cursor/mcp.json`) or **Claude Desktop** (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "fmf-data": { "command": "npx", "args": ["-y", "fmf-data-mcp"] }
  }
}
```

## Tools

| Tool | What it does |
|---|---|
| `search_etsy_sample` | Search the bundled free 50-shop sample by `country`, `keyword` (shop name or headline) and `min_growth` (28-day growth %). Returns shops plus the $19 full-file link. |
| `list_x402_endpoints` | Live FMF Tools pay-per-call x402/MPP endpoints with exact USDC prices and networks. |
| `list_apify_actors` | Top Publicrecords Apify Store Actors with URLs and prices. |

## Pricing

| Product | Price | Link |
|---|---|---|
| Free 50-shop Etsy sample (bundled) | $0 | included |
| Full fast-growing Etsy shops snapshot, 58,208 shops, CSV | **$19 one-time** | [Buy on Stripe](https://buy.stripe.com/cNi4gz3lacSIblhcR1bsc01?client_reference_id=gh) |
| Domain report (x402) | $0.00125 / call, Base USDC | https://mpp-domain.fmf-x402.workers.dev/mpp/domain/report |
| Embeddings (x402) | $0.001 / call, Base USDC | https://mpp-ai.fmf-x402.workers.dev/mpp/embeddings |
| DNS lookup (x402) | $0.00125 / call, Base or Solana USDC | https://mpp-tools.fmf-x402.workers.dev/mpp/dns/lookup |
| SEC EDGAR company submissions (x402) | $0.001007 / call, Base USDC | https://mpp-compat.fmf-x402.workers.dev/edgar/company-submissions |
| Forward geocoding (x402) | $0.001006 / call, Base USDC | https://mpp-compat.fmf-x402.workers.dev/mapbox/geocode-forward |
| [Etsy Search Scraper](https://apify.com/publicrecords/etsy-search-scraper) (Apify) | $0.002 per listing row + $0.0001 start | Apify Store |
| [Etsy Shop Velocity](https://apify.com/publicrecords/etsy-shop-velocity) (Apify) | $0.003 per shop row + $0.0001 start | Apify Store |
| [Spotify Play Count Scraper](https://apify.com/publicrecords/spotify-play-count-scraper) (Apify) | $0.002 per track, $0.005 per artist + $0.002 start | Apify Store |
| [Sports Odds API](https://apify.com/publicrecords/sports-odds-api) (Apify) | $0.01 per event, $0.03 all markets + $0.0001 start | Apify Store |

x402 prices were read from each endpoint's unpaid HTTP 402 response on Dec 18, 2026. Apify prices are the Free-plan prices from the Dec 18, 2026 live audit. Full directory of paid endpoints and MCP servers: https://tools.fmf-x402.workers.dev. To call x402 endpoints from an agent with a wallet: `npx -y fmf-x402-mcp`.

## About the sample

The 50 shops that added the most sales in the last 28 days, from our own daily reads of public Etsy shop sales counts (snapshot Dec 17, 2026). Columns: shop, shop_url, headline, total_sales, sales_last_28d, growth_28d_pct, sales_last_7d, active_listings, reviews, rating, last_read, location, country. Unknown values are blank, never 0.

What it cannot show: shops outside our tracked panel, revenue, prices or traffic. It is a snapshot, not a live feed.

Etsy Pulse: https://www.etsypulse.ca · Questions: etsypulse@agentmail.to

## License

MIT
