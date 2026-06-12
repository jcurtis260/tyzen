import type { NextConfig } from "next";
import { execSync } from "node:child_process";

/** Allow phone/LAN testing in dev — Next.js blocks cross-origin dev assets by default */
function getDevLanOrigins(): string[] {
  const fromEnv = process.env.TYZEN_ALLOWED_DEV_ORIGINS?.split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  if (fromEnv?.length) return fromEnv;

  if (process.env.NODE_ENV !== "development") return [];

  try {
    const ip = execSync("ipconfig getifaddr en0", { encoding: "utf8" }).trim();
    return ip ? [ip] : [];
  } catch {
    return [];
  }
}

const allowedDevOrigins = getDevLanOrigins();

const nextConfig: NextConfig = {
  ...(allowedDevOrigins.length > 0 ? { allowedDevOrigins } : {}),
};

export default nextConfig;
