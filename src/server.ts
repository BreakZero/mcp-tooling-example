import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { fetchMarketData } from "./domain/market.js";

const server = new McpServer({
  name: "market-data-server",
  version: "1.1.0",
});

server.tool(
  "fetch_market_data",
  "Fetch crypto market data from CoinGecko for symbols like BTC, ETH, or SOL",
  {
    symbol: z
      .string()
      .min(1, "symbol cannot be empty")
      .describe("Crypto asset symbol, for example BTC, ETH, or SOL"),
  },
  async ({ symbol }) => {
    try {
      const result = await fetchMarketData(symbol);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown error occurred";

      return {
        content: [
          {
            type: "text",
            text: `Failed to fetch market data: ${message}`,
          },
        ],
        isError: true,
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP server is running...");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});