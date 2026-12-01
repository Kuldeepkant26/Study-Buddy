/**
 * API logic as plain functions: (request context, dependencies) → { status, body }.
 * The Vercel functions in /api and the local dev server both call these.
 */
import { DUMMY_HASH, LOCK_MS, MAX_FAILED, PIN_RE, USERNAME_RE, hashPin, signToken, verifyPin, verifyToken } from "./auth.js";
import { DuplicateUsernameError, type Repo, type Role, type UserDoc } from "./repo.js";

export interface Ctx {
  method: string;
  query: URLSearchParams;
  body: Record<string, unknown> | null;
  /** bearer token, if any */
  token: string | null;
}

export interface Deps {
  repo: Repo;
  secret: string;
  now: () => number;
}

export interface Result {
  status: number;
  body: unknown;
}

export type Handler = (ctx: Ctx, deps: Deps) => Promise<Result>;

/** Max size of one student's saved progress (JSON characters). */
export const MAX_PROGRESS_CHARS = 2_000_000;

const ok = (body: unknown, status = 200): Result => ({ status, body });
const fail = (status: number, error: string, extra: Record<string, unknown> = {}): Result => ({ status, body: { error, ...extra } });
const methodNotAllowed = () => fail(405, "Method not allowed");

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const normUsername = (v: unknown) => str(v).toLowerCase();

export function publicUser(u: UserDoc) {
  return { id: u.id, username: u.username, name: u.name, role: u.role, createdAt: u.createdAt, lastSeen: u.lastSeen ?? null };
}

const minutesLeft = (until: number, now: number) => Math.max(1, Math.ceil((until - now) / 60000));

/** Resolve the signed-in user, or an error result. Role always comes from the database. */
async function requireUser(ctx: Ctx, deps: Deps): Promise<UserDoc | Result> {
  if (!ctx.token) return fail(401, "Please log in");
  const p = verifyToken(ctx.token, deps.secret, deps.now());
  if (!p) return fail(401, "Session expired. Please log in again");
  const user = await deps.repo.findUserById(p.sub);
  if (!user) return fail(401, "This account no longer exists");
  return user;
}
const isResult = (x: UserDoc | Result): x is Result => "status" in x && "body" in x;

/** Records a wrong PIN; returns the error to send. */
async function wrongPin(user: UserDoc, deps: Deps, message: string, status = 401): Promise<Result> {
  const now = deps.now();
  const failed = user.failed + 1;
  if (failed >= MAX_FAILED) {
    await deps.repo.updateUser(user.id, { failed: 0, lockUntil: now + LOCK_MS });
    return fail(429, `Too many wrong PINs. Try again in ${minutesLeft(now + LOCK_MS, now)} minutes.`);
  }
  await deps.repo.updateUser(user.id, { failed });
  return fail(status, message);
}

/* POST /api/login  { username, pin } */
export const login: Handler = async (ctx, deps) => {
  if (ctx.method !== "POST") return methodNotAllowed();
  const username = normUsername(ctx.body?.username);
  const pin = str(ctx.body?.pin);
  if (!USERNAME_RE.test(username) || !PIN_RE.test(pin)) return fail(400, "Enter your username and your 4–6 digit PIN.");

  const now = deps.now();
  const user = await deps.repo.findUserByUsername(username);
  if (!user) {
    await verifyPin(pin, DUMMY_HASH);
    return fail(401, "Wrong username or PIN.");
  }
  if (user.lockUntil > now) return fail(429, `Too many wrong PINs. Try again in ${minutesLeft(user.lockUntil, now)} minutes.`);
  if (!(await verifyPin(pin, user.pinHash))) return wrongPin(user, deps, "Wrong username or PIN.");

  await deps.repo.updateUser(user.id, { failed: 0, lockUntil: 0, lastSeen: now });
  return ok({ token: signToken(user.id, deps.secret, now), user: publicUser({ ...user, lastSeen: now }) });
};

/* GET /api/me → current user;  PATCH /api/me { currentPin, newPin } → change own PIN */
export const me: Handler = async (ctx, deps) => {
  const user = await requireUser(ctx, deps);
  if (isResult(user)) return user;
  if (ctx.method === "GET") return ok({ user: publicUser(user) });
  if (ctx.method === "PATCH") {
    const currentPin = str(ctx.body?.currentPin);
    const newPin = str(ctx.body?.newPin);
    if (!PIN_RE.test(newPin)) return fail(400, "New PIN must be 4–6 digits.");
    const now = deps.now();
    if (user.lockUntil > now) return fail(429, `Too many wrong PINs. Try again in ${minutesLeft(user.lockUntil, now)} minutes.`);
    // 403, not 401: the session is fine, only the PIN typed is wrong
    if (!(await verifyPin(currentPin, user.pinHash))) return wrongPin(user, deps, "Current PIN is wrong.", 403);
    await deps.repo.updateUser(user.id, { pinHash: await hashPin(newPin), failed: 0, lockUntil: 0 });
    return ok({ ok: true });
  }
  return methodNotAllowed();
};

/* GET /api/progress → { data, updatedAt };  PUT /api/progress { data, updatedAt } */
export const progress: Handler = async (ctx, deps) => {
  const user = await requireUser(ctx, deps);
  if (isResult(user)) return user;

  if (ctx.method === "GET") {
    const p = await deps.repo.getProgress(user.id);
    return ok(p ?? { data: null, updatedAt: 0 });
  }

  if (ctx.method === "PUT") {
    const data = ctx.body?.data;
    const updatedAt = ctx.body?.updatedAt;
    if (!data || typeof data !== "object" || Array.isArray(data) || typeof updatedAt !== "number" || !Number.isFinite(updatedAt))
      return fail(400, "Invalid progress data.");
    if (JSON.stringify(data).length > MAX_PROGRESS_CHARS) return fail(413, "Progress data is too large.");

    // Last write wins by the time the change was made on the device.
    // If the server already has a newer copy (from another device), send it back instead.
    const stored = await deps.repo.getProgress(user.id);
    if (stored && stored.updatedAt > updatedAt) return fail(409, "Newer progress exists on the server.", stored as unknown as Record<string, unknown>);

    await deps.repo.putProgress(user.id, { data, updatedAt });
    const now = deps.now();
    if (!user.lastSeen || now - user.lastSeen > 5 * 60 * 1000) await deps.repo.updateUser(user.id, { lastSeen: now });
    return ok({ ok: true, updatedAt });
  }
  return methodNotAllowed();
};

/* Admin only.
 * GET    /api/users                             → list
 * POST   /api/users { name, username, pin, role } → create
 * PATCH  /api/users { id, pin?, name?, role? }   → reset PIN (also unlocks) / rename / change role
 * DELETE /api/users?id=…                        → delete user and their progress
 */
export const users: Handler = async (ctx, deps) => {
  const admin = await requireUser(ctx, deps);
  if (isResult(admin)) return admin;
  if (admin.role !== "admin") return fail(403, "Only an admin can manage users.");

  if (ctx.method === "GET") {
    return ok({ users: (await deps.repo.listUsers()).map(publicUser) });
  }

  if (ctx.method === "POST") {
    const name = str(ctx.body?.name);
    const username = normUsername(ctx.body?.username);
    const pin = str(ctx.body?.pin);
    const role: Role = ctx.body?.role === "admin" ? "admin" : "student";
    if (!name || name.length > 40) return fail(400, "Enter a name (up to 40 characters).");
    if (!USERNAME_RE.test(username)) return fail(400, "Username: 3–20 characters, only a–z, 0–9, dot or underscore.");
    if (!PIN_RE.test(pin)) return fail(400, "PIN must be 4–6 digits.");
    try {
      const u = await deps.repo.createUser({ name, username, role, pinHash: await hashPin(pin), failed: 0, lockUntil: 0, createdAt: deps.now() });
      return ok({ user: publicUser(u) }, 201);
    } catch (e) {
      if (e instanceof DuplicateUsernameError) return fail(409, "That username is already taken.");
      throw e;
    }
  }

  if (ctx.method === "PATCH") {
    const id = str(ctx.body?.id);
    const target = id ? await deps.repo.findUserById(id) : null;
    if (!target) return fail(404, "User not found.");
    const patch: Partial<UserDoc> = {};
    if (ctx.body?.pin !== undefined) {
      const pin = str(ctx.body.pin);
      if (!PIN_RE.test(pin)) return fail(400, "PIN must be 4–6 digits.");
      patch.pinHash = await hashPin(pin);
      patch.failed = 0;
      patch.lockUntil = 0;
    }
    if (ctx.body?.name !== undefined) {
      const name = str(ctx.body.name);
      if (!name || name.length > 40) return fail(400, "Enter a name (up to 40 characters).");
      patch.name = name;
    }
    if (ctx.body?.role !== undefined) {
      const role: Role = ctx.body.role === "admin" ? "admin" : "student";
      if (target.id === admin.id && role !== "admin") return fail(400, "You can't remove your own admin access.");
      patch.role = role;
    }
    await deps.repo.updateUser(target.id, patch);
    return ok({ user: publicUser({ ...target, ...patch }) });
  }

  if (ctx.method === "DELETE") {
    const id = ctx.query.get("id") ?? str(ctx.body?.id);
    if (!id) return fail(400, "Missing user id.");
    if (id === admin.id) return fail(400, "You can't delete your own account.");
    const target = await deps.repo.findUserById(id);
    if (!target) return fail(404, "User not found.");
    await deps.repo.deleteProgress(target.id);
    await deps.repo.deleteUser(target.id);
    return ok({ ok: true });
  }

  return methodNotAllowed();
};
