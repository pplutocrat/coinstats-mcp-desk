const STABLE_SYMBOLS = new Set(["USDT", "USDC", "DAI", "FDUSD", "USDE", "TUSD", "PYUSD", "USDG"]);

export function computePortfolioRisk(holdings, priceBySymbol) {
  if (!Array.isArray(holdings) || holdings.length === 0) {
    throw new Error("holdings must be a non-empty array of { symbol, amount }");
  }

  const positions = [];
  let totalUsd = 0;

  for (const h of holdings) {
    const sym = String(h.symbol || "").toUpperCase().trim();
    const amount = Number(h.amount);
    if (!sym || !Number.isFinite(amount) || amount < 0) {
      throw new Error(`Invalid holding entry: ${JSON.stringify(h)}`);
    }
    const coin = priceBySymbol.get(sym);
    if (!coin) throw new Error(`Missing price data for symbol: ${sym}`);
    const valueUsd = amount * Number(coin.price);
    totalUsd += valueUsd;
    positions.push({
      symbol: sym,
      amount,
      price: Number(coin.price),
      valueUsd,
      change1d: Number(coin.priceChange1d || 0),
      change1w: Number(coin.priceChange1w || 0),
      isStable: STABLE_SYMBOLS.has(sym)
    });
  }

  if (totalUsd <= 0) {
    throw new Error("Total portfolio value must be greater than zero");
  }

  positions.sort((a, b) => b.valueUsd - a.valueUsd);

  let hhi = 0;
  let stableUsd = 0;
  let weighted1d = 0;
  let weighted1w = 0;

  for (const p of positions) {
    p.weightPct = Number(((p.valueUsd / totalUsd) * 100).toFixed(2));
    const w = p.valueUsd / totalUsd;
    hhi += w * w;
    if (p.isStable) stableUsd += p.valueUsd;
    weighted1d += w * p.change1d;
    weighted1w += w * p.change1w;
  }

  const top3WeightPct = Number(positions.slice(0, 3).reduce((s, p) => s + p.weightPct, 0).toFixed(2));
  const stableRatioPct = Number(((stableUsd / totalUsd) * 100).toFixed(2));
  const effectivePositions = Number((1 / hhi).toFixed(2));

  const flags = [];
  if (positions[0].weightPct > 55 && !positions[0].isStable) {
    flags.push(`Single-asset concentration: ${positions[0].symbol} is ${positions[0].weightPct}% of total value`);
  }
  if (stableRatioPct < 10) {
    flags.push(`Low dry powder: stablecoins make up only ${stableRatioPct}%`);
  }
  if (weighted1d < -5) {
    flags.push(`Sharp 24h drawdown: portfolio is down ${weighted1d.toFixed(2)}% over 24h`);
  }

  return {
    totalUsd: Number(totalUsd.toFixed(2)),
    positionCount: positions.length,
    stableRatioPct,
    top3WeightPct,
    hhi: Number(hhi.toFixed(4)),
    effectivePositions,
    weightedChange1dPct: Number(weighted1d.toFixed(2)),
    weightedChange1wPct: Number(weighted1w.toFixed(2)),
    riskFlags: flags,
    positions
  };
}

export function filterMovers(coins, { direction = "gainers", window = "1d", minMarketCap = 100000000, limit = 5 } = {}) {
  const field = window === "1h" ? "priceChange1h" : window === "1w" ? "priceChange1w" : "priceChange1d";
  const filtered = coins.filter(c => Number(c.marketCap || 0) >= minMarketCap && !STABLE_SYMBOLS.has(String(c.symbol || "").toUpperCase()));
  filtered.sort((a, b) => {
    const av = Number(a[field] || 0);
    const bv = Number(b[field] || 0);
    return direction === "losers" ? av - bv : bv - av;
  });
  return filtered.slice(0, limit).map(c => ({
    id: c.id,
    symbol: c.symbol,
    name: c.name,
    price: c.price,
    changePct: c[field],
    marketCap: c.marketCap,
    volume: c.volume
  }));
}
