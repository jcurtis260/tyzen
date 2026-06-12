import { neon } from "@neondatabase/serverless";
import { getDatabaseUrl } from "@/lib/db/url";

export function getSql() {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL is not configured");
  }
  return neon(url);
}
