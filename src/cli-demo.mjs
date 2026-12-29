import { CoinStatsClient } from "./client.mjs";
import { callTool } from "./server.mjs";

const client = new CoinStatsClient({ demo: !process.env.COINSTATS_API_KEY });

async function main() {
  const pulse = await callTool("get_market_pulse", {}, client);
  const risk = await callTool("analyze_portfolio_risk", {
    holdings: [
      { symbol: "BTC", amount: 0.15 },
      { symbol: "SOL", amount: 35 },
      { symbol: "ETH", amount: 1.5 },
      { symbol: "USDC", amount: 2500 }
    ]
  }, client);
  const movers = await callTool("scan_movers", { direction: "gainers", window: "1d", limit: 3 }, client);
  console.log(JSON.stringify({ pulse, risk, movers }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
