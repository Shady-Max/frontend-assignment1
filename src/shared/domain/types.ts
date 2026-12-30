export interface User {
  id: string;
  name: string;
}

export interface Project {
  id: string;
  profileId: string;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
}

export type ResourceKind = "model" | "dataset" | "method" | "metric";

export interface Resource {
  id: string;
  name: string;
  kind: ResourceKind;
  architecture: "cnn" | "transformer" | "any";
}

export interface Config {
  name: string;
  description: string;
  models: string[];
  dataset: string;
  methods: string[];
  metrics: string[];
  sampleLimit: number;
}

export interface Experiment extends Config {
  id: string;
  projectId: string;
  createdAt: number;
  updatedAt: number;
}

export type RunStatus =
  "Queued" | "Running" | "Completed" | "Failed" | "Cancelled";

export interface Aggregate {
  model: string;
  method: string;
  metric: string;
  value: number;
  std: number;
  sampleCount: number;
}

export interface Results {
  synthetic: true;
  aggregates: Aggregate[];
}

export interface SampleRecord {
  id: string;
  sample: number;
  model: string;
  method: string;
  metric: string;
  value: number;
}

export interface SampleRecords {
  synthetic: true;
  records: SampleRecord[];
}

export interface Run {
  id: string;
  experimentId: string;
  configuration: Config;
  status: RunStatus;
  progress: number;
  startedAt: number;
  finishedAt?: number;
  errorMessage?: string;
  fail: boolean;
  results?: Results;
}

export interface Database {
  version: 1;
  profiles: User[];
  session: string | null;
  projects: Project[];
  experiments: Experiment[];
  runs: Run[];
  dark: boolean;
}

export interface Repository {
  read(): Database;
  write(db: Database): void;
}
