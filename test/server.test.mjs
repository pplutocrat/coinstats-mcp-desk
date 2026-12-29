import test from "node:test";
import assert from "node:assert/strict";
import { CoinStatsClient } from "../src/client.mjs";
import { callTool, handleJsonRpc, TOOLS } from "../src/server.mjs";

test("MCP initialize and tools/list return all 6 tools", async () => {
  const client = new CoinStatsClient({ demo: true });
  const init = await handleJsonRpc({ jsonrpc: "2.0", id: 1, method: "initialize" }, client);
  assert.equal(init.result.serverInfo.name, "coinstats-mcp-desk");

  const list = await handleJsonRpc({ jsonrpc: "2.0", id: 2, method: "tools/list" }, client);
  assert.equal(list.result.tools.length, TOOLS.length);
  assert.equal(list.result.tools.length, 6);
});

test("analyze_portfolio_risk computes valuation, HHI, and concentration flags", async () => {
  const client = new CoinStatsClient({ demo: true });
  const res = await callTool("analyze_portfolio_risk", {
    holdings: [
      { symbol: "BTC", amount: 1 },
      { symbol: "USDC", amount: 5000 }
    ]
  }, client);
  assert.equal(res.mode, "demo");
  assert.ok(res.totalUsd > 99000);
  assert.ok(res.stableRatioPct < 10);
  assert.ok(res.riskFlags.length >= 2);
});

test("scan_movers excludes stablecoins and sorts descending", async () => {
  const client = new CoinStatsClient({ demo: true });
  const res = await callTool("scan_movers", { direction: "gainers", window: "1d", limit: 3 }, client);
  assert.equal(res.movers.length, 3);
  assert.equal(res.movers[0].symbol, "LINK");
  assert.ok(res.movers.every(m => m.symbol !== "USDC" && m.symbol !== "USDT"));
});

test("compare_assets returns turnover ratio", async () => {
  const client = new CoinStatsClient({ demo: true });
  const res = await callTool("compare_assets", { coins: ["BTC", "SOL"] }, client);
  assert.equal(res.comparison.length, 2);
  assert.ok(res.comparison[1].volumeToMcapPct > 0);
});
