# coinstats-mcp-desk

[![Built with CoinStats API](https://img.shields.io/badge/Built%20with-CoinStats%20API-ff9332?style=flat-square)](https://openapi.coinstats.app/)

A lightweight Model Context Protocol (MCP) server for crypto portfolio risk checks, market mover scans, and side-by-side asset comparisons over the [CoinStats OpenAPI](https://openapi.coinstats.app/).

Zero external runtime dependencies. Runs directly on Node.js 20+.

## Tools exposed

1. `get_coin_snapshot` - price, 1h/24h/7d change, market cap, and 24h volume for one coin.
2. `analyze_portfolio_risk` - USD valuation, Herfindahl-Hirschman Index (HHI), effective position count, stablecoin dry-powder ratio, and plain-text risk flags.
3. `scan_movers` - non-stablecoin gainers or losers above a minimum market cap threshold.
4. `get_market_pulse` - global crypto market cap, 24h volume, and BTC dominance.
5. `get_coin_news` - latest headlines with optional ticker filtering.
6. `compare_assets` - side-by-side performance and volume-to-market-cap turnover for 2 to 5 coins.

## Quick start

```bash
# Run the built-in test suite
npm test

# Run a local demo (uses offline fixtures if COINSTATS_API_KEY is unset)
npm run demo

# Run the MCP server against the live CoinStats API
COINSTATS_API_KEY=your_key_here node src/index.mjs
```

## Claude Desktop / Cursor MCP config

```json
{
  "mcpServers": {
    "coinstats-desk": {
      "command": "node",
      "args": ["/path/to/coinstats-mcp-desk/src/index.mjs"],
      "env": {
        "COINSTATS_API_KEY": "your_key_here"
      }
    }
  }
}
```

## Notes

- If `COINSTATS_API_KEY` is not set (or `COINSTATS_DEMO=1`), the server automatically falls back to deterministic local fixtures so you can test client wiring without burning API quota.
- Built by `type33dev` for the CoinStats API Hackathon 2027 (AI & MCP Agents track). MIT licensed.
