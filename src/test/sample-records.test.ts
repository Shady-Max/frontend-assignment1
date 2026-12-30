import { describe, expect, it } from "vitest";
import type { Run, SampleRecords } from "../shared/domain/types";
import { createSeed } from "../mocks/data/seed";
import { resources } from "../mocks/data/resources";
import {
  generateResults,
  generateSampleRecords,
} from "../mocks/services/results";
import { Backend } from "../mocks/services/backend";
import { DB_KEY, LocalRepository } from "../mocks/repositories/database";
import { validateConfig } from "../shared/domain/rules";

const configuration = { ...createSeed(0).experiments[0], sampleLimit: 500 };

describe("on-demand sample records", () => {
  it("accepts 500 samples and creates 2,000 deterministic records per metric", () => {
    expect(validateConfig(configuration, resources)).toEqual([]);
    const result = generateSampleRecords(configuration);
    expect(result).toEqual(
      generateSampleRecords(structuredClone(configuration)),
    );
    expect(result.records).toHaveLength(6000);
    expect(new Set(result.records.map((r) => r.id)).size).toBe(6000);
    for (const metric of configuration.metrics)
      expect(result.records.filter((r) => r.metric === metric)).toHaveLength(
        2000,
      );
  });

  it.each([12, 24, 500])(
    "reproduces every aggregate at %i samples",
    (sampleLimit) => {
      const config = { ...configuration, sampleLimit };
      const { records } = generateSampleRecords(config);
      for (const aggregate of generateResults(config).aggregates) {
        const scores = records
          .filter(
            (r) =>
              r.model === aggregate.model &&
              r.method === aggregate.method &&
              r.metric === aggregate.metric,
          )
          .map((r) => r.value);
        const mean =
          scores.reduce((sum, value) => sum + value, 0) / scores.length;
        const std = Math.sqrt(
          scores.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
            scores.length,
        );
        expect(mean).toBe(aggregate.value);
        expect(std).toBe(aggregate.std);
        expect(scores).toHaveLength(aggregate.sampleCount);
      }
    },
  );

  it("preserves historical aggregate values from Assignment 1", () => {
    // Recorded from the untouched backup's original generator.
    expect(generateResults(createSeed(0).experiments[0]).aggregates[0]).toEqual(
      {
        model: "resnet",
        method: "gradcam",
        metric: "deletion",
        value: 0.3485634608601686,
        std: 0.07350956097668412,
        sampleCount: 12,
      },
    );
  });

  it("uses the saved configuration, enforces ownership/completion, and never stores records", () => {
    const storage = new Map<string, string>();
    const repository = new LocalRepository({
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => {
        storage.set(key, value);
      },
    });
    const db = createSeed(0);
    db.session = "alex";
    db.runs[0].configuration = configuration;
    db.runs[0].results = generateResults(configuration);
    repository.write(db);
    const backend = new Backend(repository);
    const before = storage.get(DB_KEY);
    const result = backend.request(
      "GET",
      `runs/${db.runs[0].id}/records`,
      "alex",
    ) as SampleRecords;
    expect(result.records).toHaveLength(6000);
    expect(storage.get(DB_KEY)).toBe(before);
    expect(repository.read().runs[0]).not.toHaveProperty("records");
    expect(backend.request("GET", "runs", "alex")).toEqual(
      db.runs.filter((r) => r.experimentId.startsWith("alex-")),
    );

    backend.request("PATCH", "experiments/alex-exp-0", "alex", {
      ...db.experiments[0],
      sampleLimit: 1,
    });
    expect(
      backend.request("GET", `runs/${db.runs[0].id}/records`, "alex"),
    ).toEqual(result);
    const active = backend.request("POST", "runs", "alex", {
      experimentId: "alex-exp-0",
    }) as Run;
    expect(() =>
      backend.request("GET", `runs/${active.id}/records`, "alex"),
    ).toThrow("after completion");
    expect(() =>
      backend.request("GET", "runs/history-sam-exp-0/records", "alex"),
    ).toThrow("not found");
    expect(() =>
      backend.request("GET", `runs/${db.runs[0].id}/records`, null),
    ).toThrow("select a profile");
  });
});
