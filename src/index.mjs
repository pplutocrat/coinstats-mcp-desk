#!/usr/bin/env node
import readline from "node:readline";
import { CoinStatsClient } from "./client.mjs";
import { handleJsonRpc } from "./server.mjs";

const client = new CoinStatsClient();
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n");
    return;
  }
  const reply = await handleJsonRpc(parsed, client);
  if (reply) process.stdout.write(JSON.stringify(reply) + "\n");
});
