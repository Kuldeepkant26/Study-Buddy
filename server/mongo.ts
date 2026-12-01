import { MongoClient, ObjectId, type Collection } from "mongodb";
import { DuplicateUsernameError, type ProgressDoc, type Repo, type UserDoc } from "./repo.js";

type UserRow = Omit<UserDoc, "id"> & { _id: ObjectId };
type ProgressRow = ProgressDoc & { _id: string };

/** One client per server instance (reused across requests on Vercel). */
const g = globalThis as unknown as { __sbMongo?: Promise<MongoClient> };

function client(uri: string): Promise<MongoClient> {
  if (!g.__sbMongo) {
    g.__sbMongo = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 })
      .connect()
      .catch((e) => {
        g.__sbMongo = undefined;
        throw e;
      });
  }
  return g.__sbMongo;
}

const toUser = ({ _id, ...rest }: UserRow): UserDoc => ({ ...rest, id: _id.toHexString() });
const oid = (id: string) => (ObjectId.isValid(id) ? new ObjectId(id) : null);

export class MongoRepo implements Repo {
  private ready: Promise<{ users: Collection<UserRow>; progress: Collection<ProgressRow> }>;

  constructor(uri: string, dbName: string) {
    this.ready = client(uri).then(async (c) => {
      const db = c.db(dbName);
      const users = db.collection<UserRow>("users");
      const progress = db.collection<ProgressRow>("progress");
      await users.createIndex({ username: 1 }, { unique: true });
      return { users, progress };
    });
  }

  async findUserByUsername(username: string) {
    const { users } = await this.ready;
    const row = await users.findOne({ username });
    return row ? toUser(row) : null;
  }
  async findUserById(id: string) {
    const _id = oid(id);
    if (!_id) return null;
    const { users } = await this.ready;
    const row = await users.findOne({ _id });
    return row ? toUser(row) : null;
  }
  async listUsers() {
    const { users } = await this.ready;
    return (await users.find().sort({ createdAt: 1 }).toArray()).map(toUser);
  }
  async countUsers() {
    const { users } = await this.ready;
    return users.countDocuments();
  }
  async createUser(u: Omit<UserDoc, "id">) {
    const { users } = await this.ready;
    const _id = new ObjectId();
    try {
      await users.insertOne({ ...u, _id });
    } catch (e) {
      if ((e as { code?: number }).code === 11000) throw new DuplicateUsernameError();
      throw e;
    }
    return { ...u, id: _id.toHexString() };
  }
  async updateUser(id: string, patch: Partial<Omit<UserDoc, "id">>) {
    const _id = oid(id);
    if (!_id) return;
    const { users } = await this.ready;
    await users.updateOne({ _id }, { $set: patch });
  }
  async deleteUser(id: string) {
    const _id = oid(id);
    if (!_id) return;
    const { users } = await this.ready;
    await users.deleteOne({ _id });
  }
  async getProgress(userId: string) {
    const { progress } = await this.ready;
    const row = await progress.findOne({ _id: userId });
    return row ? { data: row.data, updatedAt: row.updatedAt } : null;
  }
  async putProgress(userId: string, doc: ProgressDoc) {
    const { progress } = await this.ready;
    await progress.updateOne({ _id: userId }, { $set: { data: doc.data, updatedAt: doc.updatedAt } }, { upsert: true });
  }
  async deleteProgress(userId: string) {
    const { progress } = await this.ready;
    await progress.deleteOne({ _id: userId });
  }
}
