import { Alert, Box, Chip, MenuItem, Stack, TextField } from "@mui/material";
import type { Config, Resource } from "../../../shared/domain/types";
import { validateConfig } from "../../../shared/domain/rules";

export function ExperimentForm({
  value,
  onChange,
  resources,
}: {
  value: Config;
  onChange: (v: Config) => void;
  resources: Resource[];
}) {
  const errors = validateConfig(value, resources);
  const change = <K extends keyof Config>(key: K, v: Config[K]) =>
    onChange({ ...value, [key]: v });
  return (
    <Stack gap={2} pt={1}>
      <TextField
        label="Experiment name"
        required
        value={value.name}
        onChange={(e) => change("name", e.target.value)}
      />
      <TextField
        label="Description"
        multiline
        rows={2}
        value={value.description}
        onChange={(e) => change("description", e.target.value)}
      />
      {(["model", "dataset", "method", "metric"] as const).map((kind) => {
        const key = {
          model: "models",
          dataset: "dataset",
          method: "methods",
          metric: "metrics",
        }[kind] as "models" | "dataset" | "methods" | "metrics";
        return (
          <TextField
            key={kind}
            select
            label={
              kind === "dataset"
                ? "Dataset"
                : `${kind[0].toUpperCase() + kind.slice(1)}s`
            }
            value={value[key]}
            slotProps={{ select: { multiple: kind !== "dataset" } }}
            onChange={(e) =>
              change(
                key,
                kind === "dataset"
                  ? e.target.value
                  : typeof e.target.value === "string"
                    ? e.target.value.split(",")
                    : e.target.value,
              )
            }
          >
            {resources
              .filter((r) => r.kind === kind)
              .map((r) => (
                <MenuItem key={r.id} value={r.id}>
                  {r.name}
                  {r.architecture !== "any" ? ` (${r.architecture})` : ""}
                </MenuItem>
              ))}
          </TextField>
        );
      })}
      <TextField
        label="Sample count (1–100)"
        type="number"
        value={value.sampleLimit}
        onChange={(e) => change("sampleLimit", Number(e.target.value))}
      />{" "}
      <Box>
        <Chip
          color="primary"
          variant="outlined"
          label={`${value.models.length * value.methods.length * value.metrics.length} model × method × metric combinations`}
        />
      </Box>
      {errors.length > 0 && (
        <Alert severity="warning">
          {errors.map((e) => (
            <div key={e}>{e}</div>
          ))}
        </Alert>
      )}
    </Stack>
  );
}
