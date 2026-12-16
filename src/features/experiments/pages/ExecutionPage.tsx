import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  Chip,
  FormControlLabel,
  LinearProgress,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  useExperimentsQuery,
  useResourcesQuery,
  useStartRunMutation,
  useCancelRunMutation,
} from "../api/api";
import { useExecutions } from "../hooks/useExecutions";
import { useFeedback } from "../../../shared/hooks/useFeedback";
import { isActive } from "../../../shared/domain/rules";
import {
  AsyncState,
  ConfirmButton,
  Empty,
  PageHeading,
  Status,
  errorMessage,
  formatDate,
} from "../../../shared/components/common";

export function ExecutionPage() {
  const { experimentId = "" } = useParams();
  const q = useExperimentsQuery();
  const resources = useResourcesQuery();
  const runs = useExecutions();
  const [start, { isLoading }] = useStartRunMutation();
  const [cancel] = useCancelRunMutation();
  const [fail, setFail] = useState(false);
  const notify = useFeedback();
  const e = q.data?.find((e) => e.id === experimentId);
  const rows = runs.data?.filter((r) => r.experimentId === experimentId) ?? [];
  const active = rows.find(isActive);
  const name = (id: string) =>
    resources.data?.find((r) => r.id === id)?.name ?? id;
  return (
    <>
      <PageHeading
        title={e?.name ?? "Experiment"}
        description={
          e?.description ??
          "Configure and monitor a synthetic research experiment."
        }
        action={
          <Button
            component={Link}
            to={e ? `/experiments?project=${e.projectId}` : "/experiments"}
          >
            ← Experiments
          </Button>
        }
      />
      <AsyncState
        loading={q.isLoading || runs.isLoading || resources.isLoading}
        error={q.error || runs.error || resources.error}
        retry={() => {
          q.refetch();
          runs.refetch();
          resources.refetch();
        }}
      />
      {!e && !q.isLoading ? (
        <Empty message="Experiment not found in this profile." />
      ) : (
        e && (
          <>
            <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
              <Typography fontWeight={600} mb={2}>
                Configuration
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1} mb={2}>
                {[...e.models, e.dataset, ...e.methods, ...e.metrics].map(
                  (id) => (
                    <Chip key={id} label={name(id)} variant="outlined" />
                  ),
                )}
                <Chip label={`${e.sampleLimit} samples`} />
              </Stack>
              <Typography color="text.secondary" fontSize={12}>
                {e.models.length * e.methods.length * e.metrics.length}{" "}
                evaluation combinations · Every execution keeps a simple copy of
                these selections.
              </Typography>
              <Stack
                direction="row"
                alignItems="center"
                flexWrap="wrap"
                gap={2}
                mt={2}
              >
                <Button
                  variant="contained"
                  disabled={isLoading || !!active}
                  onClick={async () => {
                    try {
                      await start({ experimentId, fail }).unwrap();
                      notify("Execution queued.", "info");
                    } catch (e) {
                      notify(errorMessage(e), "error");
                    }
                  }}
                >
                  {isLoading
                    ? "Starting…"
                    : rows.length
                      ? "Start another execution"
                      : "Start execution"}
                </Button>
                <FormControlLabel
                  control={
                    <Switch
                      checked={fail}
                      onChange={(e) => setFail(e.target.checked)}
                    />
                  }
                  label="Simulate failure"
                />
              </Stack>
            </Paper>
            {active && (
              <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
                <Stack direction="row" justifyContent="space-between" mb={2}>
                  <Typography fontWeight={600}>
                    {active.status === "Queued"
                      ? "Queued for simulation"
                      : "Simulating evaluation"}{" "}
                    · {active.progress}%
                  </Typography>
                  <ConfirmButton
                    label="Cancel execution"
                    title="Cancel this execution?"
                    onConfirm={() => cancel(active.id).unwrap()}
                  >
                    The execution record will remain in history. No results will
                    be generated.
                  </ConfirmButton>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={active.progress}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                <Typography variant="caption" color="text.secondary">
                  Approximately eight seconds. Reload recovery is supported.
                  Polling stops after completion.
                </Typography>
              </Paper>
            )}
            <Alert severity="info" sx={{ mb: 3 }}>
              Synthetic demonstration only. No neural network or explanation
              algorithm is executed.
            </Alert>
            <Typography variant="h5" fontWeight={600} mb={2}>
              Execution history
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    {[
                      "Execution / configuration",
                      "Status",
                      "Started",
                      "Progress",
                      "Results",
                    ].map((h) => (
                      <TableCell key={h}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>
                        <Typography fontWeight={600} fontSize={13}>
                          {r.configuration.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {r.id.slice(0, 10)} · {name(r.configuration.dataset)}{" "}
                          · {r.configuration.sampleLimit} samples
                        </Typography>
                        {r.errorMessage && (
                          <Typography fontSize={12} color="error">
                            {r.errorMessage}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Status status={r.status} />
                      </TableCell>
                      <TableCell>{formatDate(r.startedAt)}</TableCell>
                      <TableCell>{r.progress}%</TableCell>
                      <TableCell>
                        {r.status === "Completed" ? (
                          <Button component={Link} to={`/results?run=${r.id}`}>
                            View results →
                          </Button>
                        ) : r.status === "Failed" ? (
                          "Start another execution above"
                        ) : r.status === "Cancelled" ? (
                          "Cancelled"
                        ) : (
                          "In progress"
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {!rows.length && (
              <Empty message="No executions yet. Start this experiment to see its progress." />
            )}
          </>
        )
      )}
    </>
  );
}
