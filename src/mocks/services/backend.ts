import type {
  Config,
  Experiment,
  Project,
  Repository,
  Run,
} from "../../shared/domain/types";
import { isActive, validateConfig } from "../../shared/domain/rules";
import { resources } from "../data/resources";
import { reconcile } from "../simulator/reconcile";
import { generateSampleRecords } from "./results";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function check(ok: unknown, status: number, message: string): asserts ok {
  if (!ok) throw new ApiError(status, message);
}

export class Backend {
  constructor(private repository: Repository) {}
  request(
    method: string,
    path: string,
    token: string | null,
    body: unknown = {},
  ) {
    const db = this.repository.read();
    reconcile(db);
    this.repository.write(db);
    const [collection, key, action] = path.split("/").filter(Boolean);
    const input = body as Record<string, unknown>;
    const save = (data: unknown) => {
      this.repository.write(db);
      return data;
    };
    if (collection === "profiles" && method === "GET") return db.profiles;
    if (collection === "auth") {
      if (method === "GET")
        return db.profiles.find((p) => p.id === db.session) ?? null;
      if (method === "DELETE") {
        db.session = null;
        return save({ ok: true });
      }
      const profile = db.profiles.find((p) => p.id === input.profileId);
      check(profile, 400, "Choose an available demonstration profile.");
      db.session = profile.id;
      return save(profile);
    }
    check(token && token === db.session, 401, "Please select a profile.");
    const ownProject = (id: string) => {
      const p = db.projects.find((p) => p.id === id && p.profileId === token);
      check(p, 404, "Project not found in this profile.");
      return p;
    };
    const ownExperiment = (id: string) => {
      const e = db.experiments.find((e) => e.id === id);
      check(e, 404, "Experiment not found.");
      ownProject(e.projectId);
      return e;
    };
    const projects = db.projects.filter((p) => p.profileId === token);
    const experiments = db.experiments.filter((e) =>
      projects.some((p) => p.id === e.projectId),
    );
    const runs = db.runs.filter((r) =>
      experiments.some((e) => e.id === r.experimentId),
    );
    if (collection === "theme") {
      if (method === "GET") return { dark: db.dark };
      db.dark = input.dark === true;
      return save({ dark: db.dark });
    }
    if (collection === "resources" && method === "GET") return resources;
    if (collection === "projects") {
      if (method === "GET") return key ? ownProject(key) : projects;
      const p = key ? ownProject(key) : undefined;
      if (method === "DELETE") {
        check(p, 404, "Project not found.");
        const ids = db.experiments
          .filter((e) => e.projectId === p.id)
          .map((e) => e.id);
        check(
          !db.runs.some((r) => ids.includes(r.experimentId) && isActive(r)),
          409,
          "Cancel active executions before deleting this project.",
        );
        db.runs = db.runs.filter((r) => !ids.includes(r.experimentId));
        db.experiments = db.experiments.filter((e) => e.projectId !== p.id);
        db.projects = db.projects.filter((x) => x.id !== p.id);
        return save({ ok: true });
      }
      check(
        typeof input.name === "string" && input.name.trim(),
        400,
        "Project name is required.",
      );
      const fields = {
        name: input.name.trim(),
        description: String(input.description ?? ""),
        updatedAt: Date.now(),
      };
      if (p) {
        Object.assign(p, fields);
        return save(p);
      }
      const created: Project = {
        ...fields,
        id: crypto.randomUUID(),
        profileId: token,
        createdAt: Date.now(),
      };
      db.projects.push(created);
      return save(created);
    }
    if (collection === "experiments") {
      if (method === "GET") return key ? ownExperiment(key) : experiments;
      const e = key ? ownExperiment(key) : undefined;
      if (method === "DELETE") {
        check(e, 404, "Experiment not found.");
        check(
          !db.runs.some((r) => r.experimentId === e.id && isActive(r)),
          409,
          "Cancel active executions before deleting this experiment.",
        );
        db.runs = db.runs.filter((r) => r.experimentId !== e.id);
        db.experiments = db.experiments.filter((x) => x.id !== e.id);
        return save({ ok: true });
      }
      const projectId = e?.projectId ?? String(input.projectId);
      ownProject(projectId);
      const c = body as Config;
      const errors = validateConfig(c, resources);
      check(!errors.length, 400, errors.join(" "));
      const fields: Config = {
        name: c.name.trim(),
        description: c.description,
        models: c.models,
        dataset: c.dataset,
        methods: c.methods,
        metrics: c.metrics,
        sampleLimit: c.sampleLimit,
      };
      if (e) {
        Object.assign(e, fields, { updatedAt: Date.now() });
        return save(e);
      }
      const created: Experiment = {
        ...fields,
        id: crypto.randomUUID(),
        projectId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      db.experiments.push(created);
      return save(created);
    }
    if (collection === "runs") {
      if (method === "GET" && !key)
        return runs.sort((a, b) => b.startedAt - a.startedAt);
      if (method === "POST" && !key) {
        const e = ownExperiment(String(input.experimentId));
        const errors = validateConfig(e, resources);
        check(!errors.length, 400, errors.join(" "));
        check(
          !runs.some((r) => r.experimentId === e.id && isActive(r)),
          409,
          "This experiment already has an active execution.",
        );
        const configuration: Config = {
          name: e.name,
          description: e.description,
          models: [...e.models],
          dataset: e.dataset,
          methods: [...e.methods],
          metrics: [...e.metrics],
          sampleLimit: e.sampleLimit,
        };
        const run: Run = {
          id: crypto.randomUUID(),
          experimentId: e.id,
          configuration,
          status: "Queued",
          progress: 0,
          startedAt: Date.now(),
          fail: input.fail === true,
        };
        db.runs.unshift(run);
        return save(run);
      }
      const run = runs.find((r) => r.id === key);
      check(run, 404, "Execution not found in this profile.");
      if (action === "records" && method === "GET") {
        check(
          run.status === "Completed",
          409,
          "Sample records are available after completion.",
        );
        return generateSampleRecords(run.configuration);
      }
      if (action === "results") {
        check(
          run.status === "Completed",
          409,
          "Results are available after completion.",
        );
        return run.results;
      }
      if (method === "GET") return run;
      check(
        action === "cancel" && isActive(run),
        409,
        "Only active executions can be cancelled.",
      );
      run.status = "Cancelled";
      run.finishedAt = Date.now();
      return save(run);
    }
    throw new ApiError(404, "Endpoint not found.");
  }
}
