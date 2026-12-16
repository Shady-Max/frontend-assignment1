import type { Config, Results } from "../../shared/domain/types";
import { resources } from "../data/resources";

// Reused seeded number generator. No configuration hashing or image records.
function random(seed: number) {
  let x = seed >>> 0;
  return () => {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

export function generateResults(c: Config): Results {
  const aggregates: Results["aggregates"] = [];
  for (const model of c.models)
    for (const method of c.methods)
      for (const metric of c.metrics) {
        const position = (id: string) =>
          resources.findIndex((r) => r.id === id) + 1;
        const rng = random(
          position(model) * 10000 + position(method) * 100 + position(metric),
        );
        const base = 0.15 + rng() * 0.55;
        const values = Array.from({ length: c.sampleLimit }, () =>
          Math.max(0.001, Math.min(0.999, base + (rng() - 0.5) * 0.25)),
        );
        const value = values.reduce((sum, v) => sum + v, 0) / values.length;
        aggregates.push({
          model,
          method,
          metric,
          value,
          std: Math.sqrt(
            values.reduce((sum, v) => sum + (v - value) ** 2, 0) /
              values.length,
          ),
          sampleCount: c.sampleLimit,
        });
      }
  return { synthetic: true, aggregates };
}
