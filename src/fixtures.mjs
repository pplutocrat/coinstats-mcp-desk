// Offline fixture dataset used when COINSTATS_DEMO=1 or in unit tests.
export const DEMO_COINS = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin", rank: 1, price: 94250.4, priceChange1h: 0.35, priceChange1d: 2.14, priceChange1w: 5.8, marketCap: 1865000000000, volume: 34200000000 },
  { id: "ethereum", symbol: "ETH", name: "Ethereum", rank: 2, price: 3380.15, priceChange1h: -0.12, priceChange1d: 1.42, priceChange1w: 3.1, marketCap: 407000000000, volume: 18400000000 },
  { id: "solana", symbol: "SOL", name: "Solana", rank: 5, price: 196.8, priceChange1h: 0.91, priceChange1d: 4.65, priceChange1w: 11.2, marketCap: 94500000000, volume: 6150000000 },
  { id: "usd-coin", symbol: "USDC", name: "USD Coin", rank: 7, price: 1.0, priceChange1h: 0.0, priceChange1d: 0.01, priceChange1w: 0.0, marketCap: 44000000000, volume: 7800000000 },
  { id: "tether", symbol: "USDT", name: "Tether", rank: 3, price: 1.0, priceChange1h: 0.0, priceChange1d: -0.01, priceChange1w: 0.0, marketCap: 138000000000, volume: 61000000000 },
  { id: "chainlink", symbol: "LINK", name: "Chainlink", rank: 12, price: 22.45, priceChange1h: 1.15, priceChange1d: 6.8, priceChange1w: 14.5, marketCap: 14100000000, volume: 980000000 },
  { id: "arbitrum", symbol: "ARB", name: "Arbitrum", rank: 42, price: 0.84, priceChange1h: -0.8, priceChange1d: -3.4, priceChange1w: -6.2, marketCap: 3450000000, volume: 410000000 }
];

export const DEMO_MARKETS = {
  marketCap: 3290000000000,
  volume: 118500000000,
  btcDominance: 56.68,
  marketCapChange: 1.87,
  volumeChange: 6.42
};

export const DEMO_NEWS = [
  { id: "n1", title: "Solana DEX volume holds above $4B for fifth straight session", source: "CoinDesk", feedDate: 1798502400000, link: "https://example.org/news/n1", coins: ["SOL"] },
  { id: "n2", title: "Spot Bitcoin ETF net inflows turn positive ahead of year-end rebalance", source: "The Block", feedDate: 1798495200000, link: "https://example.org/news/n2", coins: ["BTC"] },
  { id: "n3", title: "Ethereum L2 blob fees drop 18% after client release", source: "Blockworks", feedDate: 1798488000000, link: "https://example.org/news/n3", coins: ["ETH", "ARB"] }
];
