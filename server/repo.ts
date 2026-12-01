/**
 * Data access. The API talks only to this interface:
 *  - MongoRepo: MongoDB Atlas (used locally with MONGODB_URI and on Vercel)
 *  - MemoryRepo: in-memory, for tests and quick UI checks without a database
 */
export type Role = "admin" | "student";

export interface UserDoc {
  id: string;
  /** lowercase, unique */
  username: string;
  name: string;
  role: Role;
  pinHash: string;
  /** wrong PIN attempts in a row */
  failed: number;
  /** epoch ms until which login is blocked */
  lockUntil: number;
  createdAt: number;
  lastSeen?: number;
}

export interface ProgressDoc {
  data: unknown;
  updatedAt: number;
}

export class DuplicateUsernameError extends Error {
  constructor() {
    super("Username already taken");
  }
}

export interface Repo {
  findUserByUsername(username: string): Promise<UserDoc | null>;
  findUserById(id: string): Promise<UserDoc | null>;
  listUsers(): Promise<UserDoc[]>;
  countUsers(): Promise<number>;
  /** throws DuplicateUsernameError */
  createUser(u: Omit<UserDoc, "id">): Promise<UserDoc>;
  updateUser(id: string, patch: Partial<Omit<UserDoc, "id">>): Promise<void>;
  deleteUser(id: string): Promise<void>;
  getProgress(userId: string): Promise<ProgressDoc | null>;
  putProgress(userId: string, doc: ProgressDoc): Promise<void>;
  deleteProgress(userId: string): Promise<void>;
}

export class MemoryRepo implements Repo {
  private users = new Map<string, UserDoc>();
  private progress = new Map<string, ProgressDoc>();
  private seq = 0;

  async findUserByUsername(username: string) {
    for (const u of this.users.values()) if (u.username === username) return { ...u };
    return null;
  }
  async findUserById(id: string) {
    const u = this.users.get(id);
    return u ? { ...u } : null;
  }
  async listUsers() {
    return [...this.users.values()].map((u) => ({ ...u })).sort((a, b) => a.createdAt - b.createdAt);
  }
  async countUsers() {
    return this.users.size;
  }
  async createUser(u: Omit<UserDoc, "id">) {
    if (await this.findUserByUsername(u.username)) throw new DuplicateUsernameError();
    const doc = { ...u, id: `u${++this.seq}` };
    this.users.set(doc.id, doc);
    return { ...doc };
  }
  async updateUser(id: string, patch: Partial<Omit<UserDoc, "id">>) {
    const u = this.users.get(id);
    if (u) this.users.set(id, { ...u, ...patch });
  }
  async deleteUser(id: string) {
    this.users.delete(id);
  }
  async getProgress(userId: string) {
    const p = this.progress.get(userId);
    return p ? structuredClone(p) : null;
  }
  async putProgress(userId: string, doc: ProgressDoc) {
    this.progress.set(userId, structuredClone(doc));
  }
  async deleteProgress(userId: string) {
    this.progress.delete(userId);
  }
}
