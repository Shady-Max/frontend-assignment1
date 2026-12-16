import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import type {
  Database,
  Experiment,
  Project,
  Repository,
  Run,
} from "../shared/domain/types";
import { Backend } from "../mocks/services/backend";
import { createSeed } from "../mocks/data/seed";
import { resources } from "../mocks/data/resources";
import { generateResults } from "../mocks/services/results";
import { comparisonWarning, validateConfig } from "../shared/domain/rules";
import { LocalRepository, DB_KEY } from "../mocks/repositories/database";

class MemoryRepository implements Repository {
  db = createSeed();
  read() {
    return structuredClone(this.db);
  }
  write(db: Database) {
    this.db = structuredClone(db);
  }
}

let repo: MemoryRepository, backend: Backend;

const select = (profileId = "alex") =>
  backend.request("POST", "auth", null, { profileId });

const request = (
  method: string,
  path: string,
  body: unknown = {},
  uid = "alex",
) => backend.request(method, path, uid, body);

const start = (fail = false) =>
  request("POST", "runs", { experimentId: "alex-exp-0", fail }) as Run;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-16T10:00:00Z"));
  repo = new MemoryRepository();
  backend = new Backend(repo);
  select();
});

afterEach(() => vi.useRealTimers());

describe("profiles and session isolation", () => {
  it("lists profiles and selects a valid profile", () => {
    expect(backend.request("GET", "profiles", null)).toHaveLength(3);
    expect(select("sam")).toMatchObject({ id: "sam", name: "Sam Taylor" });
    expect(() => select("missing")).toThrow("available");
  });
  it("restores the session after creating a new backend", () =>
    expect(new Backend(repo).request("GET", "auth", null)).toMatchObject({
      id: "alex",
    }));
  it("switches to separate projects and rejects the previous token", () => {
    select("jordan");
    expect(
      (request("GET", "projects", {}, "jordan") as Project[]).every(
        (p) => p.profileId === "jordan",
      ),
    ).toBe(true);
    expect(() => request("GET", "projects")).toThrow("select a profile");
    expect(() => request("GET", "projects/alex-vision", {}, "jordan")).toThrow(
      "not found",
    );
  });
  it("logs out and prevents protected access", () => {
    request("DELETE", "auth");
    expect(backend.request("GET", "auth", null)).toBeNull();
    expect(() => request("GET", "runs")).toThrow("select a profile");
  });
  it("cannot read another profile execution or results", () => {
    select("jordan");
    expect(() =>
      request("GET", "runs/history-alex-exp-0/results", {}, "jordan"),
    ).toThrow("not found");
  });
});

describe("project and experiment CRUD", () => {
  it("creates, reads, edits, and deletes an empty project", () => {
    const p = request("POST", "projects", {
      name: "New project",
      description: "A study",
    }) as Project;
    expect(request("GET", `projects/${p.id}`)).toMatchObject({
      profileId: "alex",
    });
    expect(
      request("PATCH", `projects/${p.id}`, { name: "Edited" }),
    ).toMatchObject({ name: "Edited" });
    request("DELETE", `projects/${p.id}`);
    expect(() => request("GET", `projects/${p.id}`)).toThrow("not found");
  });
  it("creates and edits a configuration then deletes its execution history", () => {
    const e = request("POST", "experiments", {
      ...repo.db.experiments[0],
      name: "New configuration",
    }) as Experiment;
    request("PATCH", `experiments/${e.id}`, { ...e, name: "Edited" });
    expect(request("GET", `experiments/${e.id}`)).toMatchObject({
      name: "Edited",
    });
    const run = request("POST", "runs", { experimentId: e.id }) as Run;
    request("POST", `runs/${run.id}/cancel`);
    request("DELETE", `experiments/${e.id}`);
    expect(repo.db.runs.some((r) => r.experimentId === e.id)).toBe(false);
  });
  it("cascades project deletion through experiments and results", () => {
    request("DELETE", "projects/alex-vision");
    expect(repo.db.experiments.some((e) => e.projectId === "alex-vision")).toBe(
      false,
    );
    expect(repo.db.runs.some((r) => r.experimentId.startsWith("alex-"))).toBe(
      false,
    );
  });
  it("prevents deletion while an execution is active", () => {
    const run = start();
    expect(() => request("DELETE", "projects/alex-vision")).toThrow(
      "Cancel active",
    );
    expect(() => request("DELETE", "experiments/alex-exp-0")).toThrow(
      "Cancel active",
    );
    request("POST", `runs/${run.id}/cancel`);
    request("DELETE", "projects/alex-vision");
  });
  it("rejects cross-profile experiment edits", () => {
    select("sam");
    expect(() =>
      request("PATCH", "experiments/alex-exp-0", repo.db.experiments[0], "sam"),
    ).toThrow("not found");
  });
});

describe("configuration validation", () => {
  it("accepts a complete baseline", () =>
    expect(validateConfig(repo.db.experiments[0], resources)).toEqual([]));
  it.each([
    { name: "" },
    { models: [] },
    { dataset: "" },
    { methods: [] },
    { metrics: ["missing"] },
    { sampleLimit: 0 },
    { sampleLimit: 101 },
    { sampleLimit: 1.5 },
  ])("rejects invalid configuration %j", (change) =>
    expect(
      validateConfig({ ...repo.db.experiments[0], ...change }, resources)
        .length,
    ).toBeGreaterThan(0),
  );
  it("prevents Grad-CAM on ViT and permits supported methods", () => {
    expect(
      validateConfig(
        { ...repo.db.experiments[0], models: ["vit"] },
        resources,
      ).join(),
    ).toContain("CNN");
    expect(
      validateConfig(
        { ...repo.db.experiments[0], models: ["vit"], methods: ["ig"] },
        resources,
      ),
    ).toEqual([]);
  });
});

describe("execution lifecycle and configuration copies", () => {
  it("moves queued → running → completed with persisted aggregate results", () => {
    const r = start();
    expect(r.status).toBe("Queued");
    vi.advanceTimersByTime(1000);
    expect(request("GET", `runs/${r.id}`)).toMatchObject({ status: "Running" });
    vi.advanceTimersByTime(7500);
    expect(request("GET", `runs/${r.id}`)).toMatchObject({
      status: "Completed",
      progress: 100,
      finishedAt: r.startedAt + 8000,
      results: { synthetic: true },
    });
  });
  it("recovers unfinished execution after reload", () => {
    const r = start();
    vi.advanceTimersByTime(10000);
    expect(
      new Backend(repo).request("GET", `runs/${r.id}`, "alex"),
    ).toMatchObject({ status: "Completed" });
  });
  it("cancels permanently and never generates results", () => {
    const r = start();
    request("POST", `runs/${r.id}/cancel`);
    vi.advanceTimersByTime(10000);
    expect(request("GET", `runs/${r.id}`)).toMatchObject({
      status: "Cancelled",
    });
    expect(() => request("GET", `runs/${r.id}/results`)).toThrow(
      "after completion",
    );
  });
  it("fails on demand and allows another execution with a new identity", () => {
    const r = start(true);
    vi.advanceTimersByTime(9000);
    expect(request("GET", `runs/${r.id}`)).toMatchObject({
      status: "Failed",
      errorMessage: expect.stringContaining("Controlled"),
    });
    const next = start();
    expect(next.id).not.toBe(r.id);
    vi.advanceTimersByTime(9000);
    expect(request("GET", `runs/${next.id}`)).toMatchObject({
      status: "Completed",
    });
    expect(request("GET", `runs/${r.id}`)).toMatchObject({ status: "Failed" });
  });
  it("prevents duplicate concurrent executions of one experiment", () => {
    start();
    expect(() => start()).toThrow("already has an active");
  });
  it("keeps historical configuration stable after edits", () => {
    const r = start();
    request("PATCH", "experiments/alex-exp-0", {
      ...repo.db.experiments[0],
      name: "Edited",
      sampleLimit: 25,
      models: ["vit"],
      methods: ["ig"],
    });
    const stored = request("GET", `runs/${r.id}`) as Run;
    expect(stored.configuration).toMatchObject({
      name: "CNN faithfulness baseline",
      sampleLimit: 12,
      models: ["resnet", "vgg"],
    });
  });
});

describe("aggregate results, comparison, and storage", () => {
  it("generates deterministic aggregate-only values", () => {
    const c = repo.db.experiments[0];
    const result = generateResults(c);
    expect(result).toEqual(generateResults(structuredClone(c)));
    expect(result.aggregates).toHaveLength(12);
    expect(result).not.toHaveProperty("samples");
    for (const row of result.aggregates) {
      expect(row.value).toBeGreaterThan(0);
      expect(row.value).toBeLessThan(1);
      expect(row.std).toBeGreaterThanOrEqual(0);
      expect(row.sampleCount).toBe(12);
    }
  });
  it("warns about different datasets", () => {
    const a = repo.db.runs[0],
      b = structuredClone(a);
    expect(comparisonWarning([a, b])).toBe("");
    b.configuration.dataset = "cifar";
    expect(comparisonWarning([a, b])).toContain("Different datasets");
  });
  it("persists only in the lite namespace, preserving original data", () => {
    localStorage.clear();
    localStorage.setItem("xaibench.database.v1", "original sentinel");
    const storage = new LocalRepository(localStorage);
    const db = storage.read();
    db.session = "jordan";
    db.dark = true;
    storage.write(db);
    expect(new LocalRepository(localStorage).read()).toMatchObject({
      session: "jordan",
      dark: true,
    });
    expect(localStorage.getItem("xaibench.database.v1")).toBe(
      "original sentinel",
    );
    expect(DB_KEY).toBe("xaibench-lite.database.v1");
  });
  it("recovers corrupt storage", () => {
    localStorage.setItem(DB_KEY, "invalid");
    expect(new LocalRepository(localStorage).read().profiles).toHaveLength(3);
  });
});
