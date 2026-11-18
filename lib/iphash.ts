import "server-only";
import { createHash } from "node:crypto";

export function clientIp(req: Request): string {
  return (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
}

export function hashIp(ip: string): string {
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(-16) ?? "onehome";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}
