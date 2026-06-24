import { open } from "sqlite";
import sqlite3 from "sqlite3";

import { createSchema } from "./schema";
import { getStalePendingOrders } from "./queries/order_queries";
import { sendSlackMessage } from "./slack";

const ALERT_CHANNEL = "#order-alerts";
const STALE_DAYS = 3;

async function checkStalePendingOrders(): Promise<void> {
  const db = await open({
    filename: "ecommerce.db",
    driver: sqlite3.Database,
  });

  await createSchema(db, false);

  const staleOrders = await getStalePendingOrders(db, STALE_DAYS);

  if (staleOrders.length === 0) {
    return;
  }

  const lines = staleOrders.map(
    (o) =>
      `• *${o.customer_name}* — ${o.phone ?? "no phone"} (Order ${o.order_number}, ${o.days_pending}d pending)`
  );

  const text =
    `:warning: *${staleOrders.length} order(s) pending for more than ${STALE_DAYS} days:*\n` +
    lines.join("\n");

  await sendSlackMessage(ALERT_CHANNEL, text);
}

checkStalePendingOrders();
