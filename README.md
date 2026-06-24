# Queries — E-Commerce Data Utilities

A TypeScript/SQLite utility library for querying an e-commerce database, with a daily cron job that alerts on stale pending orders via Slack.

## Requirements

- Node.js 18+
- npm

## Setup

```bash
npm run setup
```

This installs dependencies and generates `.claude/settings.local.json` from the settings template (required for Claude Code hooks to work).

Copy the environment template and fill in your Slack bot token:

```bash
cp .env.example .env
```

## Running

```bash
# Create the database and run the daily order-alert check
npx tsx src/main.ts
```

On first run, `main.ts` creates `ecommerce.db` and all tables via `createSchema()`, then checks for stale orders.

## Environment Variables

| Variable          | Description                                              |
|-------------------|----------------------------------------------------------|
| `SLACK_BOT_TOKEN` | Slack bot token with `chat:write` scope (xoxb-…)        |

The bot must be invited to the `#order-alerts` channel before alerts will post.

## Slack Integration

`src/slack.ts` exports a single function:

```typescript
sendSlackMessage(channel: string, text: string): Promise<void>
```

It calls `chat.postMessage` on the Slack Web API using the `SLACK_BOT_TOKEN` env var. No additional dependencies — uses Node's built-in `fetch`.

## Cron Job

`src/main.ts` is the entry point executed once per day. Each run:

1. Opens (or creates) `ecommerce.db`.
2. Ensures the schema exists.
3. Queries for orders with `status = 'pending'` older than **3 days**.
4. Posts a summary to `#order-alerts` if any are found, including the customer name, phone number, order number, and how many days it has been pending.

## Query Modules

All query functions live in `src/queries/` and accept a `Database` instance as their first argument.

| File                    | Description                                      |
|-------------------------|--------------------------------------------------|
| `order_queries.ts`      | Order lookups, status filters, stale-order check |
| `customer_queries.ts`   | Customer profiles, search, segments              |
| `product_queries.ts`    | Product catalogue and SKU lookups                |
| `inventory_queries.ts`  | Stock levels and warehouse queries               |
| `analytics_queries.ts`  | Revenue, conversion, and trend reports           |
| `promotion_queries.ts`  | Discount codes and promotion eligibility         |
| `review_queries.ts`     | Product reviews and ratings                      |
| `shipping_queries.ts`   | Shipping address and fulfilment queries          |

## Database Schema

Tables: `customers`, `addresses`, `orders`, `order_items`, `products`, `categories`, `inventory`, `warehouses`, `reviews`, `customer_segments`, `customer_activity_log`, `promotions`.

Schema is defined in `src/schema.ts` and created automatically on first run.

## Claude Code Hooks

Three hooks run automatically when working in this repo with Claude Code:

- **`hooks/read_hook.js`** — blocks reads of `.env` files.
- **`hooks/tsc.js`** — runs `tsc --noEmit` after every `.ts` file write; blocks on errors.
- **`hooks/query_hook.js`** — AI-powered duplicate query detector (disabled by default).

Run `npm run setup` to activate them.
