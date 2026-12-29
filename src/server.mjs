import { CoinStatsClient } from "./client.mjs";
import { computePortfolioRisk, filterMovers } from "./analytics.mjs";

export const TOOLS = [
  {
    name: "get_coin_snapshot",
    description: "Fetch current price, 1h/24h/7d change, market cap, and 24h volume for one coin via CoinStats.",
    inputSchema: {
      type: "object",
      properties: {
        coin: { type: "string", description: "CoinStats id or ticker symbol, e.g. bitcoin, SOL, ETH" }
      },
      required: ["coin"]
    }
  },
  {
    name: "analyze_portfolio_risk",
    description: "Compute USD valuation, HHI concentration, stablecoin ratio, top-3 weight, and risk flags for a list of holdings.",
    inputSchema: {
      type: "object",
      properties: {
        holdings: {
          type: "array",
          items: {
            type: "object",
            properties: {
              symbol: { type: "string" },
              amount: { type: "number" }
            },
            required: ["symbol", "amount"]
          }
        }
      },
      required: ["holdings"]
    }
  },
  {
    name: "scan_movers",
    description: "List top non-stablecoin gainers or losers filtered by minimum market cap.",
    inputSchema: {
      type: "object",
      properties: {
        direction: { type: "string", enum: ["gainers", "losers"], default: "gainers" },
        window: { type: "string", enum: ["1h", "1d", "1w"], default: "1d" },
        minMarketCap: { type: "number", default: 100000000 },
        limit: { type: "number", default: 5 }
      }
    }
  },
  {
    name: "get_market_pulse",
    description: "Return global crypto market cap, 24h volume, and BTC dominance from CoinStats.",
    inputSchema: { type: "object", properties: {} }
  },
  {
    name: "get_coin_news",
    description: "Fetch recent crypto news headlines from CoinStats, optionally filtered by ticker symbol.",
    inputSchema: {
      type: "object",
      properties: {
        symbol: { type: "string", description: "Optional ticker filter such as BTC or SOL" },
        limit: { type: "number", default: 5 }
      }
    }
  },
  {
    name: "compare_assets",
    description: "Compare two to five crypto assets side by side on price performance and volume-to-mcap turnover.",
    inputSchema: {
      type: "object",
      properties: {
        coins: {
          type: "array",
          items: { type: "string" },
          minItems: 2,
          maxItems: 5
        }
      },
      required: ["coins"]
    }
  }
];

export async function callTool(name, args = {}, client = new CoinStatsClient()) {
  switch (name) {
    case "get_coin_snapshot": {
      const coin = await client.getCoin(args.coin);
      return {
        mode: client.demo ? "demo" : "live",
        id: coin.id,
        symbol: coin.symbol,
        name: coin.name,
        rank: coin.rank,
        price: coin.price,
        change1hPct: coin.priceChange1h,
        change1dPct: coin.priceChange1d,
        change1wPct: coin.priceChange1w,
        marketCap: coin.marketCap,
        volume24h: coin.volume
      };
    }
    case "analyze_portfolio_risk": {
      const coins = await client.listCoins({ limit: 100 });
      const bySym = new Map(coins.map(c => [String(c.symbol).toUpperCase(), c]));
      for (const h of args.holdings || []) {
        const sym = String(h.symbol || "").toUpperCase();
        if (sym && !bySym.has(sym)) {
          const single = await client.getCoin(sym);
          bySym.set(sym, single);
        }
      }
      return { mode: client.demo ? "demo" : "live", ...computePortfolioRisk(args.holdings, bySym) };
    }
    case "scan_movers": {
      const coins = await client.listCoins({ limit: 100 });
      return {
        mode: client.demo ? "demo" : "live",
        movers: filterMovers(coins, args)
      };
    }
    case "get_market_pulse": {
      const m = await client.getMarkets();
      return { mode: client.demo ? "demo" : "live", ...m };
    }
    case "get_coin_news": {
      const items = await client.getNews({ limit: Math.min(Number(args.limit || 5) * 3, 30) });
      const sym = args.symbol ? String(args.symbol).toUpperCase() : null;
      const filtered = sym
        ? items.filter(n => (n.coins || []).map(x => String(x).toUpperCase()).includes(sym) || String(n.title || "").toUpperCase().includes(sym))
        : items;
      return {
        mode: client.demo ? "demo" : "live",
        articles: filtered.slice(0, Number(args.limit || 5))
      };
    }
    case "compare_assets": {
      const list = Array.isArray(args.coins) ? args.coins : [];
      if (list.length < 2) throw new Error("Provide at least 2 coins to compare");
      const fetched = await Promise.all(list.map(c => client.getCoin(c)));
      return {
        mode: client.demo ? "demo" : "live",
        comparison: fetched.map(c => ({
          symbol: c.symbol,
          price: c.price,
          change1dPct: c.priceChange1d,
          change1wPct: c.priceChange1w,
          marketCap: c.marketCap,
          volumeToMcapPct: c.marketCap ? Number(((c.volume / c.marketCap) * 100).toFixed(2)) : 0
        }))
      };
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

export async function handleJsonRpc(msg, client) {
  if (!msg || typeof msg !== "object") return null;
  const { id, method, params } = msg;

  if (method === "notifications/initialized") return null;

  try {
    if (method === "initialize") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "coinstats-mcp-desk", version: "0.1.0" }
        }
      };
    }
    if (method === "tools/list") {
      return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
    }
    if (method === "tools/call") {
      const data = await callTool(params?.name, params?.arguments || {}, client);
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }]
        }
      };
    }
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` }
    };
  } catch (err) {
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32000, message: err instanceof Error ? err.message : String(err) }
    };
  }
}
