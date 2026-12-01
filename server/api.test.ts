import { beforeEach, describe, expect, it } from "vitest";
import { hashPin, signToken, verifyPin, verifyToken, LOCK_MS } from "./auth";
import { login, me, progress, users, type Ctx, type Deps } from "./handlers";
import { MemoryRepo } from "./repo";

const SECRET = "test-secret-test-secret-test-secret";
let repo: MemoryRepo;
let clock: number;
let deps: Deps;

const ctx = (method: string, body: Record<string, unknown> | null = null, token: string | null = null, query = ""): Ctx => ({
  method,
  body,
  token,
  query: new URLSearchParams(query),
});

async function makeUser(username: string, pin: string, role: "admin" | "student" = "student") {
  return repo.createUser({ username, name: username, role, pinHash: await hashPin(pin), failed: 0, lockUntil: 0, createdAt: clock });
}
async function tokenFor(username: string, pin: string) {
  const r = await login(ctx("POST", { username, pin }), deps);
  expect(r.status).toBe(200);
  return (r.body as { token: string }).token;
}

beforeEach(() => {
  repo = new MemoryRepo();
  clock = Date.UTC(2026, 11, 1, 12);
  deps = { repo, secret: SECRET, now: () => clock };
});

describe("auth helpers", () => {
  it("hashes and verifies PINs", async () => {
    const h = await hashPin("1234");
    expect(h).not.toContain("1234");
    expect(await verifyPin("1234", h)).toBe(true);
    expect(await verifyPin("1235", h)).toBe(false);
  });
  it("rejects tampered, foreign and expired tokens", () => {
    const t = signToken("u1", SECRET, clock);
    expect(verifyToken(t, SECRET, clock)?.sub).toBe("u1");
    expect(verifyToken(t, "another-secret-another-secret!!", clock)).toBeNull();
    const [body, sig] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "admin", iat: clock, exp: clock + 1e9 })).toString("base64url");
    expect(verifyToken(`${forged}.${sig}`, SECRET, clock)).toBeNull();
    expect(verifyToken(`${body}.x`, SECRET, clock)).toBeNull();
    expect(verifyToken(t, SECRET, clock + 31 * 24 * 3600 * 1000)).toBeNull();
  });
});

describe("login", () => {
  it("logs in with username (any case) and PIN", async () => {
    await makeUser("lakshita", "1234", "admin");
    const r = await login(ctx("POST", { username: "  Lakshita ", pin: "1234" }), deps);
    expect(r.status).toBe(200);
    expect((r.body as { user: { role: string } }).user.role).toBe("admin");
  });
  it("gives the same error for unknown user and wrong PIN", async () => {
    await makeUser("lakshita", "1234");
    const a = await login(ctx("POST", { username: "nobody", pin: "1234" }), deps);
    const b = await login(ctx("POST", { username: "lakshita", pin: "9999" }), deps);
    expect(a).toEqual(b);
    expect(a.status).toBe(401);
  });
  it("locks the account for 15 minutes after 5 wrong PINs", async () => {
    await makeUser("lakshita", "1234");
    for (let i = 0; i < 4; i++) expect((await login(ctx("POST", { username: "lakshita", pin: "0000" }), deps)).status).toBe(401);
    expect((await login(ctx("POST", { username: "lakshita", pin: "0000" }), deps)).status).toBe(429);
    // even the right PIN is refused while locked
    expect((await login(ctx("POST", { username: "lakshita", pin: "1234" }), deps)).status).toBe(429);
    clock += LOCK_MS + 1000;
    expect((await login(ctx("POST", { username: "lakshita", pin: "1234" }), deps)).status).toBe(200);
  });
  it("validates input and method", async () => {
    expect((await login(ctx("POST", { username: "ab", pin: "12" }), deps)).status).toBe(400);
    expect((await login(ctx("GET"), deps)).status).toBe(405);
  });
});

describe("me", () => {
  it("returns the user and changes the PIN only with the right current PIN", async () => {
    await makeUser("riya", "1111");
    const t = await tokenFor("riya", "1111");
    expect((await me(ctx("GET", null, t), deps)).status).toBe(200);
    expect((await me(ctx("PATCH", { currentPin: "0000", newPin: "2222" }, t), deps)).status).toBe(403);
    expect((await me(ctx("PATCH", { currentPin: "1111", newPin: "22" }, t), deps)).status).toBe(400);
    expect((await me(ctx("PATCH", { currentPin: "1111", newPin: "2222" }, t), deps)).status).toBe(200);
    expect((await login(ctx("POST", { username: "riya", pin: "2222" }), deps)).status).toBe(200);
  });
  it("needs a valid token", async () => {
    expect((await me(ctx("GET"), deps)).status).toBe(401);
    expect((await me(ctx("GET", null, "garbage"), deps)).status).toBe(401);
  });
});

describe("progress", () => {
  it("saves and loads; refuses older writes and returns the newer copy", async () => {
    await makeUser("riya", "1111");
    const t = await tokenFor("riya", "1111");
    expect((await progress(ctx("GET", null, t), deps)).body).toEqual({ data: null, updatedAt: 0 });
    expect((await progress(ctx("PUT", { data: { stats: { a: 1 } }, updatedAt: 100 }, t), deps)).status).toBe(200);
    expect((await progress(ctx("GET", null, t), deps)).body).toEqual({ data: { stats: { a: 1 } }, updatedAt: 100 });
    const stale = await progress(ctx("PUT", { data: { stats: {} }, updatedAt: 50 }, t), deps);
    expect(stale.status).toBe(409);
    expect(stale.body).toMatchObject({ data: { stats: { a: 1 } }, updatedAt: 100 });
    expect((await progress(ctx("PUT", { data: [1], updatedAt: 200 }, t), deps)).status).toBe(400);
  });
  it("keeps each user's progress separate", async () => {
    await makeUser("a1a", "1111");
    await makeUser("b2b", "2222");
    const ta = await tokenFor("a1a", "1111");
    const tb = await tokenFor("b2b", "2222");
    await progress(ctx("PUT", { data: { who: "a" }, updatedAt: 1 }, ta), deps);
    expect((await progress(ctx("GET", null, tb), deps)).body).toEqual({ data: null, updatedAt: 0 });
  });
});

describe("users (admin)", () => {
  it("admin creates, lists, resets PIN and deletes users", async () => {
    await makeUser("lakshita", "1234", "admin");
    const t = await tokenFor("lakshita", "1234");
    const created = await users(ctx("POST", { name: "Riya", username: "riya", pin: "4321" }, t), deps);
    expect(created.status).toBe(201);
    const id = (created.body as { user: { id: string; role: string } }).user.id;
    expect((created.body as { user: { role: string } }).user.role).toBe("student");
    expect((await users(ctx("POST", { name: "Riya 2", username: "RIYA", pin: "4321" }, t), deps)).status).toBe(409);

    const list = await users(ctx("GET", null, t), deps);
    expect((list.body as { users: { pinHash?: string }[] }).users).toHaveLength(2);
    expect(JSON.stringify(list.body)).not.toContain("scrypt");

    expect((await users(ctx("PATCH", { id, pin: "9999" }, t), deps)).status).toBe(200);
    expect((await login(ctx("POST", { username: "riya", pin: "9999" }), deps)).status).toBe(200);

    const tr = await tokenFor("riya", "9999");
    await progress(ctx("PUT", { data: { x: 1 }, updatedAt: 1 }, tr), deps);
    expect((await users(ctx("DELETE", null, t, `id=${id}`), deps)).status).toBe(200);
    expect(await repo.getProgress(id)).toBeNull();
    // deleted user's token stops working
    expect((await me(ctx("GET", null, tr), deps)).status).toBe(401);
  });
  it("students can't manage users; admin can't delete or demote self", async () => {
    const admin = await makeUser("lakshita", "1234", "admin");
    await makeUser("riya", "1111");
    const ts = await tokenFor("riya", "1111");
    expect((await users(ctx("GET", null, ts), deps)).status).toBe(403);
    expect((await users(ctx("POST", { name: "x", username: "xxx", pin: "1234" }, ts), deps)).status).toBe(403);
    const ta = await tokenFor("lakshita", "1234");
    expect((await users(ctx("DELETE", null, ta, `id=${admin.id}`), deps)).status).toBe(400);
    expect((await users(ctx("PATCH", { id: admin.id, role: "student" }, ta), deps)).status).toBe(400);
  });
  it("role comes from the database, not the token", async () => {
    const u = await makeUser("riya", "1111", "admin");
    const t = await tokenFor("riya", "1111");
    await repo.updateUser(u.id, { role: "student" });
    expect((await users(ctx("GET", null, t), deps)).status).toBe(403);
  });
  it("validates new user fields", async () => {
    await makeUser("lakshita", "1234", "admin");
    const t = await tokenFor("lakshita", "1234");
    expect((await users(ctx("POST", { name: "", username: "riya", pin: "1234" }, t), deps)).status).toBe(400);
    expect((await users(ctx("POST", { name: "Riya", username: "r!", pin: "1234" }, t), deps)).status).toBe(400);
    expect((await users(ctx("POST", { name: "Riya", username: "riya", pin: "12a4" }, t), deps)).status).toBe(400);
  });
});
