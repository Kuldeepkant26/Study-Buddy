/**
 * Creates (or resets) an admin account in MongoDB.
 *
 *   npm run create-admin -- --username lakshita --name Lakshita
 *
 * Asks for the PIN in the terminal. Reads MONGODB_URI (and MONGODB_DB) from .env.
 * If the username exists, its PIN is reset and it is made an admin.
 */
import { createInterface } from "node:readline/promises";
import { stdin, stdout, exit } from "node:process";
import { MongoClient } from "mongodb";
import { hashPin, PIN_RE, USERNAME_RE } from "../server/auth.js";
import { MongoRepo } from "../server/mongo.js";

try {
  process.loadEnvFile(".env");
} catch {
  /* no .env file: rely on real environment variables */
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set. Add it to .env first (see .env.example).");
  exit(1);
}

const rl = createInterface({ input: stdin, output: stdout });
const username = (arg("username") ?? (await rl.question("Username (3–20 chars, a–z 0–9 . _): "))).trim().toLowerCase();
if (!USERNAME_RE.test(username)) {
  console.error("Invalid username.");
  exit(1);
}
const name = (arg("name") ?? (await rl.question("Display name: "))).trim() || username;
const pin = (await rl.question("PIN (4–6 digits): ")).trim();
rl.close();
if (!PIN_RE.test(pin)) {
  console.error("PIN must be 4–6 digits.");
  exit(1);
}

const repo = new MongoRepo(uri, process.env.MONGODB_DB || "study-buddy");
const existing = await repo.findUserByUsername(username);
if (existing) {
  await repo.updateUser(existing.id, { role: "admin", name, pinHash: await hashPin(pin), failed: 0, lockUntil: 0 });
  console.log(`Updated "${username}": now an admin with the new PIN.`);
} else {
  await repo.createUser({ username, name, role: "admin", pinHash: await hashPin(pin), failed: 0, lockUntil: 0, createdAt: Date.now() });
  console.log(`Created admin "${username}".`);
}

// close the shared client so the script exits
const g = globalThis as unknown as { __sbMongo?: Promise<MongoClient> };
await (await g.__sbMongo)?.close();
