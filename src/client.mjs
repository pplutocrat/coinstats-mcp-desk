import { DEMO_COINS, DEMO_MARKETS, DEMO_NEWS } from "./fixtures.mjs";

const BASE_URL = process.env.COINSTATS_BASE_URL || "https://openapiv1.coinstats.app";

export class CoinStatsClient {
  constructor({ apiKey = process.env.COINSTATS_API_KEY || "", demo = process.env.COINSTATS_DEMO === "1", fetchImpl = fetch } = {}) {
    this.apiKey = apiKey;
    this.demo = demo || !apiKey;
    this.fetchImpl = fetchImpl;
  }

  async request(path, params = {}) {
    const url = new URL(path, BASE_URL);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
    const res = await this.fetchImpl(url.toString(), {
      headers: {
        accept: "application/json",
        "X-API-KEY": this.apiKey
      }
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`CoinStats API ${res.status}: ${text.slice(0, 200)}`);
    }
    return res.json();
  }

  async listCoins({ limit = 50, currency = "USD" } = {}) {
    if (this.demo) return DEMO_COINS.slice(0, limit);
    const data = await this.request("/coins", { limit, currency });
    return Array.isArray(data) ? data : (data.result || data.coins || []);
  }

  async getCoin(coinIdOrSymbol, currency = "USD") {
    const q = String(coinIdOrSymbol || "").trim().toLowerCase();
    if (!q) throw new Error("coin id or symbol is required");
    if (this.demo) {
      const hit = DEMO_COINS.find(c => c.id === q || c.symbol.toLowerCase() === q || c.name.toLowerCase() === q);
      if (!hit) throw new Error(`Coin not found in demo dataset: ${coinIdOrSymbol}`);
      return hit;
    }
    try {
      return await this.request(`/coins/${encodeURIComponent(q)}`, { currency });
    } catch {
      const coins = await this.listCoins({ limit: 100, currency });
      const hit = coins.find(c => c.id?.toLowerCase() === q || c.symbol?.toLowerCase() === q);
      if (!hit) throw new Error(`Coin not found: ${coinIdOrSymbol}`);
      return hit;
    }
  }

  async getMarkets() {
    if (this.demo) return DEMO_MARKETS;
    return this.request("/markets");
  }

  async getNews({ limit = 10, type = "latest" } = {}) {
    if (this.demo) return DEMO_NEWS.slice(0, limit);
    const data = await this.request(`/news/type/${encodeURIComponent(type)}`, { limit });
    return Array.isArray(data) ? data : (data.result || data.news || []);
  }
}
