import type { Database, Repository } from "../../shared/domain/types";
import { createSeed } from "../data/seed";

export const DB_KEY = "xaibench-lite.database.v1";

export class LocalRepository implements Repository {
  constructor(private storage: Pick<Storage, "getItem" | "setItem">) {}
  read(): Database {
    const raw = this.storage.getItem(DB_KEY);
    if (raw) {
      try {
        const db = JSON.parse(raw) as Database;
        if (
          db.version === 1 &&
          Array.isArray(db.profiles) &&
          Array.isArray(db.projects)
        )
          return db;
      } catch {
        /* Recover corrupt demo database. */
      }
    }
    const db = createSeed();
    this.write(db);
    return db;
  }
  write(db: Database) {
    this.storage.setItem(DB_KEY, JSON.stringify(db));
  }
}
