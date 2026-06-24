# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is an e-commerce data utilities project that provides query functions for a SQLite database. The project uses TypeScript with ES modules (`"type": "module"`).

## Development Commands

```bash
# Install dependencies and configure Claude hooks
npm run setup

# Run the main entry point (creates ecommerce.db and schema)
npx tsx src/main.ts

# Run the SDK example
npm run sdk

# Type check without emitting
npx tsc --noEmit
```

`npm run setup` runs `npm install` and then `scripts/init-claude.js`, which generates `.claude/settings.local.json` from `.claude/settings.example.json` by substituting `$PWD` with the actual working directory. This must be run before hooks will work.

## Hooks

Three Claude Code hooks are configured in `.claude/settings.example.json` (activated via `npm run setup`):

- **`hooks/read_hook.js`** (PreToolUse: Read) — blocks reading `.env` files.
- **`hooks/tsc.js`** (PostToolUse: Write|Edit|MultiEdit) — runs TypeScript type checking after every `.ts`/`.tsx` file write. Blocks the tool result with errors if type checking fails.
- **`hooks/query_hook.js`** (disabled with early `process.exit(0)`) — an AI-powered hook using `@anthropic-ai/claude-agent-sdk` that was designed to detect duplicate query functions in `src/queries/` before writes land.

## Database

The SQLite database (`ecommerce.db`) is created at runtime by `src/main.ts` using `createSchema()` from `src/schema.ts`. Tables:

- `customers`, `addresses`, `customer_segments`, `customer_activity_log`
- `products`, `categories`, `inventory`, `warehouses`
- `orders`, `order_items`
- `reviews`
- `promotions`

## Query Patterns

All query functions accept a `Database` instance as the first argument and return a `Promise`. Use `db.get()` for single rows, `db.all()` for multiple rows, and parameterized queries (`?` placeholders) always.

```typescript
export function getCustomerByEmail(db: Database, email: string): Promise<any> {
  return new Promise((resolve, reject) => {
    db.get(`SELECT * FROM customers WHERE email = ?`, [email], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}
```

## Critical Guidance

- All database queries must be written in `./src/queries/`.
- The `@anthropic-ai/claude-agent-sdk` package (formerly `@anthropic-ai/claude-code`) is available for building agentic workflows; `sdk.ts` is a starter template.
