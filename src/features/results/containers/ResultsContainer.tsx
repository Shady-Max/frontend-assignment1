import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Alert,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useExecutions, useResourcesQuery } from "../../experiments";
import { useResultsQuery } from "../api/api";
import { comparisonWarning } from "../../../shared/domain/rules";
import {
  AsyncState,
  Empty,
  PageHeading,
  SyntheticNotice,
  formatDate,
} from "../../../shared/components/common";
import { ResultsView } from "../components/ResultsView";
import { SampleRecordsContainer } from "./SampleRecordsContainer";

export function ResultsContainer() {
  const [params, setParams] = useSearchParams();
  const runs = useExecutions();
  const resources = useResourcesQuery();
  const completed = runs.data?.filter((r) => r.status === "Completed") ?? [];
  const selected =
    completed.find((r) => r.id === params.get("run")) ?? completed[0];
  const [compare, setCompare] = useState("");
  const second = completed.find((r) => r.id === compare);
  const a = useResultsQuery(selected?.id ?? "", { skip: !selected });
  const b = useResultsQuery(second?.id ?? "", { skip: !second });
  const [metric, setMetric] = useState("");
  const [model, setModel] = useState("all");
  const [method, setMethod] = useState("all");
  const metrics = selected?.configuration.metrics ?? [];
  const activeMetric = metrics.includes(metric) ? metric : (metrics[0] ?? "");
  const name = (id: string) =>
    resources.data?.find((r) => r.id === id)?.name ?? id;
  const rows = [
    { run: selected, data: a.currentData, label: "A" },
    { run: second, data: b.currentData, label: "B" },
  ].flatMap(({ run, data, label }) =>
    run && data
      ? data.aggregates
          .filter(
            (r) =>
              r.metric === activeMetric &&
              (model === "all" || r.model === model) &&
              (method === "all" || r.method === method),
          )
          .map((r) => ({
            ...r,
            label: `${label} · ${run.configuration.name}`,
            modelName: name(r.model),
            methodName: name(r.method),
          }))
      : [],
  );
  return (
    <>
      <PageHeading
        title="Results & comparison"
        description="Inspect aggregate values and compare completed executions in one place."
      />
      <SyntheticNotice />
      <AsyncState
        loading={runs.isLoading || resources.isLoading}
        error={runs.error || resources.error}
        retry={() => {
          runs.refetch();
          resources.refetch();
        }}
      />
      {!completed.length && !runs.isLoading ? (
        <Empty message="Complete an experiment to inspect its results." />
      ) : (
        selected && (
          <>
            <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
              <Stack gap={2}>
                <TextField
                  select
                  label="Execution A"
                  value={selected.id}
                  onChange={(e) => {
                    setParams({ run: e.target.value });
                    setModel("all");
                    setMethod("all");
                  }}
                >
                  {completed.map((r) => (
                    <MenuItem key={r.id} value={r.id}>
                      {r.configuration.name} · {formatDate(r.startedAt)} ·{" "}
                      {r.id.slice(0, 8)}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  label="Compare with execution B (optional)"
                  value={second?.id ?? ""}
                  onChange={(e) => setCompare(e.target.value)}
                >
                  <MenuItem value="">No comparison</MenuItem>
                  {completed.map((r) => (
                    <MenuItem key={r.id} value={r.id}>
                      {r.configuration.name} · {formatDate(r.startedAt)} ·{" "}
                      {r.id.slice(0, 8)}
                    </MenuItem>
                  ))}
                </TextField>
                <Stack direction={{ xs: "column", sm: "row" }} gap={2}>
                  <TextField
                    select
                    label="Metric"
                    value={activeMetric}
                    sx={{ flex: 1 }}
                    onChange={(e) => setMetric(e.target.value)}
                  >
                    {metrics.map((id) => (
                      <MenuItem key={id} value={id}>
                        {name(id)}
                      </MenuItem>
                    ))}
                  </TextField>
                  {[
                    ["Model", model, setModel, "model"],
                    ["Method", method, setMethod, "method"],
                  ].map(([label, value, setter, kind]) => (
                    <TextField
                      key={label as string}
                      select
                      label={label as string}
                      value={value}
                      sx={{ flex: 1 }}
                      onChange={(e) =>
                        (setter as (v: string) => void)(e.target.value)
                      }
                    >
                      <MenuItem value="all">All {kind as string}s</MenuItem>
                      {resources.data
                        ?.filter((r) => r.kind === kind)
                        .map((r) => (
                          <MenuItem key={r.id} value={r.id}>
                            {r.name}
                          </MenuItem>
                        ))}
                    </TextField>
                  ))}
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  Without execution B, the table compares models and methods
                  within A. All metrics use fixed predefined definitions.
                </Typography>
              </Stack>
            </Paper>
            {second && comparisonWarning([selected, second]) && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                {comparisonWarning([selected, second])}
              </Alert>
            )}
            {second && !second.configuration.metrics.includes(activeMetric) && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                Execution B did not evaluate this metric.
              </Alert>
            )}
            <AsyncState
              loading={a.isLoading || b.isLoading}
              error={a.error || b.error}
              retry={() => {
                a.refetch();
                if (second) b.refetch();
              }}
            />
            {!rows.length && !a.isLoading ? (
              <Empty message="No aggregate rows match these filters." />
            ) : (
              <ResultsView rows={rows} metric={name(activeMetric)} />
            )}
            <SampleRecordsContainer
              key={selected.id}
              runId={selected.id}
              metric={activeMetric}
              model={model}
              method={method}
              resources={resources.data ?? []}
            />
          </>
        )
      )}
    </>
  );
}
