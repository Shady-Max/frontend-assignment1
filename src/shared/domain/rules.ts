import type { Config, Resource, Run } from "./types";

export const isActive = (r: Run) =>
  r.status === "Queued" || r.status === "Running";

export function validateConfig(c: Config, resources: Resource[]): string[] {
  const errors: string[] = [];
  if (typeof c.name !== "string" || !c.name.trim())
    errors.push("Experiment name is required.");
  for (const [kind, ids] of [
    ["model", c.models],
    ["dataset", [c.dataset]],
    ["method", c.methods],
    ["metric", c.metrics],
  ] as const) {
    if (
      !Array.isArray(ids) ||
      !ids.length ||
      ids.some((id) => !resources.some((r) => r.id === id && r.kind === kind))
    )
      errors.push(`Select valid ${kind} resources.`);
    else if (new Set(ids).size !== ids.length)
      errors.push(`Duplicate ${kind} selection.`);
  }
  if (
    !Number.isInteger(c.sampleLimit) ||
    c.sampleLimit < 1 ||
    c.sampleLimit > 100
  )
    errors.push("Sample count must be an integer between 1 and 100.");
  if (c.models?.includes("vit") && c.methods?.includes("gradcam"))
    errors.push(
      "Grad-CAM requires a CNN model. Use Integrated Gradients, LIME, or Occlusion with ViT.",
    );
  return errors;
}

export function comparisonWarning(runs: Run[]) {
  return new Set(runs.map((r) => r.configuration.dataset)).size > 1
    ? "Different datasets: synthetic scores are not directly comparable."
    : "";
}
