# mcp-market-data

一个基于 MCP TypeScript SDK 的本地 `stdio` Server，用于返回加密资产行情数据。

当前内置了一个工具：

- `fetch_market_data`

当前支持的示例币种：

- `BTC`
- `ETH`
- `SOL`

返回的是项目内 mock 数据，便于先完成 MCP 接入、调试和 Inspector 验证。

## 环境要求

- Node.js 22+，本地验证环境为 `v25.8.1`
- npm

## 安装依赖

```bash
npm install
```

## 开发模式运行

开发模式会直接运行 TypeScript 源码，并在文件变更后自动重启：

```bash
npm run dev
```

入口文件是：

- `src/server.ts`

## 生成构建产物

执行：

```bash
npm run build
```

构建完成后会生成 `dist` 目录，当前产物为：

```text
dist/server.js
dist/domain/market.js
```

如果你只想直接运行构建后的 MCP Server，可以执行：

```bash
node dist/server.js
```

这是一个 `stdio` MCP Server，通常不会像普通 HTTP 服务那样暴露端口，而是由 MCP Client 或 Inspector 以子进程方式拉起。

## 用 MCP Inspector 连接本项目

推荐先构建产物，再让 Inspector 拉起 `dist/server.js`：

```bash
npx @modelcontextprotocol/inspector node dist/server.js
```

启动后，按官方默认行为：

- Inspector UI 地址通常是 `http://localhost:6274`
- Inspector Proxy 默认端口通常是 `6277`

如果你想直接用源码调试，也可以让 Inspector 启动 TypeScript 入口：

```bash
npx @modelcontextprotocol/inspector npx tsx src/server.ts
```

## 在 Inspector 中验证

### 1. 连接服务

执行上面的 Inspector 命令后，在浏览器打开：

```text
http://localhost:6274
```

如果 Inspector 没有自动连接，确认传给 Inspector 的启动命令是：

```text
node dist/server.js
```

或者：

```text
npx tsx src/server.ts
```

连接成功后，可以看到服务元数据：

- Server name: `market-data-server`
- Version: `1.0.0`

### 2. 检查工具是否注册成功

在 Inspector 的 Tools 区域，应该能看到：

- `fetch_market_data`

工具描述为：

```text
Fetch market price data for a crypto symbol like BTC, ETH, or SOL
```

### 3. 发起一次成功调用

选择 `fetch_market_data`，输入参数：

```json
{
  "symbol": "BTC"
}
```

期望返回类似结果：

```json
{
  "symbol": "BTC",
  "price": 94500,
  "currency": "USD",
  "source": "mock"
}
```

你也可以测试：

```json
{
  "symbol": "ETH"
}
```

或：

```json
{
  "symbol": "SOL"
}
```

### 4. 发起一次失败调用

为了验证错误处理，可以输入一个不存在的币种：

```json
{
  "symbol": "DOGE"
}
```

期望看到错误返回，内容类似：

```text
Failed to fetch market data: No market data found for symbol: DOGE
```

这说明：

- 参数已经传入工具
- 工具执行了业务逻辑
- 服务端错误被按 MCP Tool Result 返回

## 当前项目结构

```text
.
├── src
│   ├── domain
│   │   └── market.ts
│   └── server.ts
├── dist
└── package.json
```

## 实现说明

- `src/server.ts` 负责创建 MCP Server、注册工具并通过 `StdioServerTransport` 对外提供能力
- `src/domain/market.ts` 负责 mock 行情数据查询逻辑
- 当前工具注册方式使用的是 MCP SDK 的 `registerTool(...)`

## 参考

- MCP Inspector 官方文档: https://modelcontextprotocol.io/docs/tools
- MCP Inspector 仓库: https://github.com/modelcontextprotocol/inspector
