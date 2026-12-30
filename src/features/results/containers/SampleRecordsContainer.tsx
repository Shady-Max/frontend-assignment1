import { useCallback, useMemo, useState } from "react";
import { MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import type { Resource } from "../../../shared/domain/types";
import { AsyncState, Empty } from "../../../shared/components/common";
import { useSampleRecordsQuery } from "../api/api";
import { SampleRecordsView } from "../components/SampleRecordsView";

export function SampleRecordsContainer({
  runId,
  metric,
  model,
  method,
  resources,
}: {
  runId: string;
  metric: string;
  model: string;
  method: string;
  resources: Resource[];
}) {
  const query = useSampleRecordsQuery(runId);
  const [sort, setSort] = useState("sample");
  const [selectedId, setSelectedId] = useState("");
  const names = useMemo(
    () => new Map(resources.map((r) => [r.id, r.name])),
    [resources],
  );
  const name = (id: string) => names.get(id) ?? id;
  const onSelect = useCallback((id: string) => setSelectedId(id), []);
  const rows = useMemo(
    () =>
      (query.currentData?.records ?? [])
        .filter(
          (r) =>
            r.metric === metric &&
            (model === "all" || r.model === model) &&
            (method === "all" || r.method === method),
        )
        .sort((a, b) => {
          const order =
            sort === "score-asc"
              ? a.value - b.value
              : sort === "score-desc"
                ? b.value - a.value
                : a.sample - b.sample;
          return order || a.id.localeCompare(b.id);
        })
        .map((r) => ({
          ...r,
          modelName: names.get(r.model) ?? r.model,
          methodName: names.get(r.method) ?? r.method,
        })),
    [query.currentData, metric, model, method, sort, names],
  );
  const selected = rows.find((r) => r.id === selectedId);

  return (
    <Stack gap={2} mt={3}>
      <Typography variant="h5" fontWeight={600}>
        Sample-level results
      </Typography>
      <Typography color="text.secondary" fontSize={13}>
        Synthetic records for execution A. Metric, model, and method filters
        above apply to both aggregates and records. Scores reproduce the
        aggregate means and standard deviations; no image or neural network is
        evaluated.
      </Typography>
      <TextField
        select
        label="Sort sample records"
        value={sort}
        sx={{ width: 260 }}
        onChange={(event) => setSort(event.target.value)}
      >
        <MenuItem value="sample">Sample number</MenuItem>
        <MenuItem value="score-asc">Score: low to high</MenuItem>
        <MenuItem value="score-desc">Score: high to low</MenuItem>
      </TextField>
      <AsyncState
        loading={query.isFetching}
        error={query.error}
        retry={query.refetch}
      />
      {query.currentData && !query.error && (
        <>
          <Typography role="status" data-testid="sample-record-count">
            {rows.length.toLocaleString("en-US")} records · {name(metric)}
          </Typography>
          <Paper
            variant="outlined"
            sx={{ p: 2 }}
            aria-label="Selected sample details"
          >
            {selected ? (
              <Typography>
                Sample {selected.sample} · {selected.modelName} ·{" "}
                {selected.methodName}
                {" · "}
                {name(metric)}: {selected.value.toFixed(6)}
              </Typography>
            ) : (
              <Typography color="text.secondary">
                Select a visible record to inspect its score.
              </Typography>
            )}
          </Paper>
          {rows.length ? (
            <SampleRecordsView
              key={`${metric}:${model}:${method}:${sort}`}
              rows={rows}
              selectedId={selected?.id ?? ""}
              onSelect={onSelect}
            />
          ) : (
            <Empty message="No sample records match these filters." />
          )}
        </>
      )}
    </Stack>
  );
}
