import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import Add from "@mui/icons-material/Add";
import {
  useExperimentsQuery,
  useResourcesQuery,
  useSaveExperimentMutation,
  useDeleteExperimentMutation,
} from "../api/api";
import { ExperimentForm } from "../components/ExperimentForm";
import { useProjectScope } from "../../projects";
import { useFeedback } from "../../../shared/hooks/useFeedback";
import { validateConfig } from "../../../shared/domain/rules";
import type { Config } from "../../../shared/domain/types";
import {
  AsyncState,
  ConfirmButton,
  Empty,
  PageHeading,
  errorMessage,
} from "../../../shared/components/common";

const empty: Config = {
  name: "",
  description: "",
  models: [],
  dataset: "",
  methods: [],
  metrics: [],
  sampleLimit: 12,
};

export function ExperimentsContainer() {
  const scope = useProjectScope();
  const q = useExperimentsQuery();
  const resources = useResourcesQuery();
  const [save, { isLoading }] = useSaveExperimentMutation();
  const [remove] = useDeleteExperimentMutation();
  const [draft, setDraft] = useState<(Config & { id?: string }) | null>(null);
  const notify = useFeedback();
  const navigate = useNavigate();
  const rows = q.data?.filter((e) => e.projectId === scope.projectId) ?? [];
  return (
    <>
      <PageHeading
        title="Experiments"
        description="Configure a focused evaluation, then follow its execution."
        action={
          <Button
            variant="contained"
            startIcon={<Add />}
            disabled={!scope.project}
            onClick={() => setDraft({ ...empty })}
          >
            New experiment
          </Button>
        }
      />
      <TextField
        select
        label="Research project"
        value={scope.projectId}
        sx={{ minWidth: 300, mb: 3 }}
        onChange={(e) => scope.setProjectId(e.target.value)}
      >
        {scope.projects.data?.map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {p.name}
          </MenuItem>
        ))}
      </TextField>
      <AsyncState
        loading={q.isLoading || resources.isLoading}
        error={q.error || resources.error || scope.projects.error}
        retry={() => {
          q.refetch();
          resources.refetch();
          scope.projects.refetch();
        }}
      />
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              {["Experiment", "Configuration", "Samples", "Actions"].map(
                (h) => (
                  <TableCell key={h}>{h}</TableCell>
                ),
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((e) => (
              <TableRow key={e.id}>
                <TableCell>
                  <Typography fontWeight={600}>{e.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {e.description}
                  </Typography>
                </TableCell>
                <TableCell>
                  {e.models.length} models · {e.methods.length} methods ·{" "}
                  {e.metrics.length} metrics
                </TableCell>
                <TableCell>{e.sampleLimit}</TableCell>
                <TableCell align="right">
                  <Button
                    variant="contained"
                    size="small"
                    component={Link}
                    to={`/experiments/${e.id}`}
                  >
                    Open experiment →
                  </Button>
                  <Button onClick={() => setDraft({ ...e })}>Edit</Button>
                  <ConfirmButton
                    label="Delete"
                    title="Delete experiment and its history?"
                    onConfirm={async () => {
                      await remove(e.id).unwrap();
                      notify("Experiment deleted.");
                    }}
                  >
                    All associated executions and results will be removed.
                    Cancel active executions first.
                  </ConfirmButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {!rows.length && !q.isLoading && (
        <Empty
          message={
            scope.project
              ? "No experiments yet. Create your first configuration."
              : "Create a research project first."
          }
          action={
            !scope.project && (
              <Button component={Link} to="/projects">
                Open projects
              </Button>
            )
          }
        />
      )}
      <Dialog
        open={!!draft}
        onClose={() => !isLoading && setDraft(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {draft?.id ? "Edit experiment" : "Configure experiment"}
        </DialogTitle>
        <DialogContent>
          {draft && (
            <ExperimentForm
              value={draft}
              onChange={(v) => setDraft({ ...v, id: draft.id })}
              resources={resources.data ?? []}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button disabled={isLoading} onClick={() => setDraft(null)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={
              isLoading ||
              !draft ||
              !!validateConfig(draft, resources.data ?? []).length
            }
            onClick={async () => {
              try {
                const e = await save({
                  ...draft!,
                  projectId: scope.projectId,
                }).unwrap();
                notify(
                  draft?.id ? "Experiment updated." : "Experiment created.",
                );
                setDraft(null);
                navigate(`/experiments/${e.id}`);
              } catch (e) {
                notify(errorMessage(e), "error");
              }
            }}
          >
            {isLoading ? "Saving…" : "Save experiment"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
