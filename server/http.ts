import type { IncomingMessage, ServerResponse } from "node:http";
import { hashPin } from "./auth.js";
import type { Ctx, Deps, Handler } from "./handlers.js";
import { MemoryRepo, type Repo } from "./repo.js";
import { MongoRepo } from "./mongo.js";

class ConfigError extends Error {}

const g = globalThis as unknown as { __sbRepo?: Repo; __sbSeeded?: Promise<void> };

/**
 * Picks the data store:
 *  - DATA_STORE=memory (local only, never in production): in-memory, optional DEV_ADMIN="username:pin" seed
 *  - otherwise MongoDB via MONGODB_URI (+ optional MONGODB_DB, default "study-buddy")
 */
async function getDeps(): Promise<Deps> {
  const secret = process.env.AUTH_SECRET ?? "";
  if (secret.length < 16) throw new ConfigError("AUTH_SECRET is missing or too short (use 32+ random characters).");

  if (!g.__sbRepo) {
    if (process.env.DATA_STORE === "memory" && process.env.NODE_ENV !== "production") {
      g.__sbRepo = new MemoryRepo();
      const seed = process.env.DEV_ADMIN;
      if (seed) {
        const [username, pin] = seed.split(":");
        const repo = g.__sbRepo;
        g.__sbSeeded = (async () => {
          await repo.createUser({ name: username.charAt(0).toUpperCase() + username.slice(1), username, role: "admin", pinHash: await hashPin(pin), failed: 0, lockUntil: 0, createdAt: Date.now() });
        })();
      }
    } else {
      const uri = process.env.MONGODB_URI;
      if (!uri) throw new ConfigError("MONGODB_URI is not set.");
      g.__sbRepo = new MongoRepo(uri, process.env.MONGODB_DB || "study-buddy");
    }
  }
  await g.__sbSeeded;
  return { repo: g.__sbRepo, secret, now: Date.now };
}

type Req = IncomingMessage & { body?: unknown };

async function readBody(req: Req): Promise<Record<string, unknown> | null> {
  if (req.method === "GET" || req.method === "HEAD") return null;
  // Vercel may have parsed the body already
  if (req.body !== undefined && req.body !== null && req.body !== "") {
    const b = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    return b && typeof b === "object" ? (b as Record<string, unknown>) : null;
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > 4_000_000) throw Object.assign(new Error("Body too large"), { status: 413 });
    chunks.push(chunk as Buffer);
  }
  if (!chunks.length) return null;
  const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  return parsed && typeof parsed === "object" ? parsed : null;
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

/** Adapter: Node/Vercel request → handler → JSON response. */
export async function run(req: Req, res: ServerResponse, handler: Handler) {
  try {
    let body: Record<string, unknown> | null;
    try {
      body = await readBody(req);
    } catch (e) {
      const status = (e as { status?: number }).status ?? 400;
      return send(res, status, { error: status === 413 ? "Request too large." : "Invalid JSON." });
    }
    const auth = req.headers.authorization ?? "";
    const ctx: Ctx = {
      method: req.method ?? "GET",
      query: new URL(req.url ?? "/", "http://localhost").searchParams,
      body,
      token: auth.startsWith("Bearer ") ? auth.slice(7) : null,
    };
    const deps = await getDeps();
    const result = await handler(ctx, deps);
    send(res, result.status, result.body);
  } catch (e) {
    if (e instanceof ConfigError) {
      console.error("[study-buddy api] config:", e.message);
      return send(res, 500, { error: `Server setup problem: ${e.message}` });
    }
    console.error("[study-buddy api]", e);
    send(res, 500, { error: "Server error. Please try again." });
  }
}
