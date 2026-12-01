import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "Hiányzik a DATABASE_URL. Másold le a .env.example fájlt .env néven, és indítsd el az adatbázist: docker compose up -d",
    );
  }
  return drizzle({ client: postgres(url, { max: 10 }), schema });
}

// Fejlesztés közben a hot reload újratölti a modult; a globalThis-en tartott
// példány miatt nem nyitunk minden mentéskor új kapcsolatkészletet.
const globalForDb = globalThis as unknown as {
  db?: ReturnType<typeof createDb>;
};

export const db = globalForDb.db ?? createDb();
if (process.env.NODE_ENV !== "production") globalForDb.db = db;

export { schema };
