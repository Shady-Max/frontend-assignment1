import type { Database, Config } from "../../shared/domain/types";
import { generateResults } from "../services/results";

export function createSeed(now = Date.now()): Database {
  const profiles = [
    { id: "alex", name: "Alex Morgan" },
    { id: "sam", name: "Sam Taylor" },
    { id: "jordan", name: "Jordan Lee" },
  ];
  const config: Config = {
    name: "CNN faithfulness baseline",
    description:
      "Compare two attribution methods using synthetic aggregate values.",
    models: ["resnet", "vgg"],
    dataset: "imagenet",
    methods: ["gradcam", "ig"],
    metrics: ["deletion", "insertion", "infidelity"],
    sampleLimit: 12,
  };
  const projects = profiles.map((p) => ({
    id: `${p.id}-vision`,
    profileId: p.id,
    name: "Visual explanation research",
    description: "A personal workspace for exploring explanation faithfulness.",
    createdAt: now - 86400000,
    updatedAt: now - 86400000,
  }));
  const experiments = profiles.flatMap((p) =>
    [0, 1].map((n) => ({
      ...config,
      id: `${p.id}-exp-${n}`,
      projectId: `${p.id}-vision`,
      name: n ? "Attribution comparison" : config.name,
      sampleLimit: n ? 24 : 12,
      createdAt: now - 3600000 * (n + 1),
      updatedAt: now - 3600000 * (n + 1),
    })),
  );
  const runs = experiments.map((e, i) => ({
    id: `history-${e.id}`,
    experimentId: e.id,
    configuration: structuredClone(e),
    status: "Completed" as const,
    progress: 100,
    startedAt: now - 3600000 * (i + 1),
    finishedAt: now - 3600000 * (i + 1) + 8000,
    fail: false,
    results: generateResults(e),
  }));
  return {
    version: 1,
    profiles,
    session: null,
    projects,
    experiments,
    runs,
    dark: false,
  };
}
