import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";

const db = drizzle(process.env.DATABASE_URL!);

await db.execute(sql`CREATE TABLE IF NOT EXISTS "fulfillment_stage" (
    "key" varchar(32) PRIMARY KEY,
    "label" varchar(64) NOT NULL,
    "position" integer NOT NULL
)`);

await db.execute(sql`INSERT INTO "fulfillment_stage" ("key", "label", "position") VALUES
    ('received', 'Received', 1),
    ('in_progress', 'In Progress', 2),
    ('ready', 'Ready', 3),
    ('out_for_delivery', 'Out for Delivery', 4),
    ('delivered', 'Delivered', 5)
    ON CONFLICT ("key") DO NOTHING`);

console.log("Stages added");
process.exit();