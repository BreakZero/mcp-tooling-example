import "dotenv/config";

export type MarketData = {
  id: string;
  symbol: string;
  price: number;
  currency: string;
  source: string;
  change24h?: number | null;
  lastUpdatedAt?: number | null;
};

const SYMBOL_TO_COINGECKO_ID: Record<string, string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  SOL: "solana",
};

function getCoinGeckoConfig() {
  const plan = (process.env.COINGECKO_API_PLAN || "demo").toLowerCase();
  const apiKey = process.env.COINGECKO_API_KEY;

  if (!apiKey) {
    throw new Error("Missing COINGECKO_API_KEY");
  }

  if (plan === "pro") {
    return {
      baseUrl: "https://pro-api.coingecko.com/api/v3",
      headers: {
        "x-cg-pro-api-key": apiKey,
      },
      source: "coingecko-pro",
    };
  }

  return {
    baseUrl: "https://api.coingecko.com/api/v3",
    headers: {
      "x-cg-demo-api-key": apiKey,
    },
    source: "coingecko-demo",
  };
}

function resolveCoinId(symbol: string): string {
  const normalizedSymbol = symbol.trim().toUpperCase();

  if (!normalizedSymbol) {
    throw new Error("symbol is required");
  }

  const coinId = SYMBOL_TO_COINGECKO_ID[normalizedSymbol];

  if (!coinId) {
    throw new Error(`Unsupported symbol: ${normalizedSymbol}`);
  }

  return coinId;
}

export async function fetchMarketData(symbol: string): Promise<MarketData> {
  const normalizedSymbol = symbol.trim().toUpperCase();
  const coinId = resolveCoinId(normalizedSymbol);
  const { baseUrl, headers, source } = getCoinGeckoConfig();

  const url = new URL(`${baseUrl}/simple/price`);
  url.searchParams.set("ids", coinId);
  url.searchParams.set("vs_currencies", "usd");
  url.searchParams.set("include_24hr_change", "true");
  url.searchParams.set("include_last_updated_at", "true");

  const response = await fetch(url.toString(), {
    method: "GET",
    headers,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`CoinGecko API error: ${response.status} ${text}`);
  }

  const json = (await response.json()) as Record<
    string,
    {
      usd?: number;
      usd_24h_change?: number;
      last_updated_at?: number;
    }
  >;

  const data = json[coinId];

  if (!data || typeof data.usd !== "number") {
    throw new Error(`No price data returned for ${coinId}`);
  }

  return {
    id: coinId,
    symbol: normalizedSymbol,
    price: data.usd,
    currency: "USD",
    source,
    change24h: typeof data.usd_24h_change === "number" ? data.usd_24h_change : null,
    lastUpdatedAt:
      typeof data.last_updated_at === "number" ? data.last_updated_at : null,
  };
}