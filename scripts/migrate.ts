import "dotenv/config";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { db } from "../src/db";

async function main() {
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Migrációk lefutottak.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
