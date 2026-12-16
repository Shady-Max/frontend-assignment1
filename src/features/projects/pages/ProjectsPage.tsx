import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Add from "@mui/icons-material/Add";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import {
  useProjectsQuery,
  useSaveProjectMutation,
  useDeleteProjectMutation,
} from "../api/api";
import { useExperimentsQuery } from "../../experiments";
import {
  AsyncState,
  ConfirmButton,
  Empty,
  PageHeading,
  errorMessage,
} from "../../../shared/components/common";
import { useFeedback } from "../../../shared/hooks/useFeedback";
import type { Project } from "../../../shared/domain/types";

export function ProjectsPage() {
  const { projectId } = useParams();
  const q = useProjectsQuery();
  const experiments = useExperimentsQuery();
  const [save, { isLoading }] = useSaveProjectMutation();
  const [remove] = useDeleteProjectMutation();
  const [draft, setDraft] = useState<Partial<Project> | null>(null);
  const notify = useFeedback();
  const navigate = useNavigate();
  const p = q.data?.find((x) => x.id === projectId);
  return (
    <>
      <PageHeading
        title={p?.name ?? "Research projects"}
        description={
          p?.description ?? "Your personal collections of research experiments."
        }
        action={
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setDraft({ name: "", description: "" })}
          >
            New project
          </Button>
        }
      />
      <AsyncState loading={q.isLoading} error={q.error} retry={q.refetch} />
      {projectId && !p && !q.isLoading ? (
        <Empty message="Project not found in this profile." />
      ) : p ? (
        <>
          <Stack direction="row" gap={1} mb={3}>
            <Button component={Link} to="/projects">
              ← All projects
            </Button>
            <Button onClick={() => setDraft({ ...p })}>Edit project</Button>
            <ConfirmButton
              label="Delete project"
              title="Delete this project and its experiments?"
              onConfirm={async () => {
                await remove(p.id).unwrap();
                notify("Project deleted.");
                navigate("/projects");
              }}
            >
              All associated experiments, executions, and results will be
              deleted. Active executions must be cancelled first.
            </ConfirmButton>
          </Stack>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              <Typography variant="h5" fontWeight={600}>
                Project experiments
              </Typography>
              <Button
                component={Link}
                to={`/experiments?project=${p.id}`}
                variant="contained"
              >
                Configure experiment
              </Button>
            </Stack>
            <AsyncState
              loading={experiments.isLoading}
              error={experiments.error}
              retry={experiments.refetch}
            />
            {experiments.data
              ?.filter((e) => e.projectId === p.id)
              .map((e) => (
                <Stack
                  key={e.id}
                  py={2}
                  direction="row"
                  justifyContent="space-between"
                  borderBottom="1px solid"
                  borderColor="divider"
                >
                  <Box>
                    <Typography fontWeight={600}>{e.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {e.models.length} models · {e.methods.length} methods ·{" "}
                      {e.sampleLimit} samples
                    </Typography>
                  </Box>
                  <Button component={Link} to={`/experiments/${e.id}`}>
                    Open experiment →
                  </Button>
                </Stack>
              ))}
            {!experiments.data?.some((e) => e.projectId === p.id) &&
              !experiments.isLoading && (
                <Empty message="No experiments yet. Configure your first experiment." />
              )}
          </Paper>
        </>
      ) : (
        <Box className="project-grid">
          {q.data?.map((p) => (
            <Card variant="outlined" key={p.id}>
              <CardContent sx={{ p: 3 }}>
                <FolderOutlined color="primary" />
                <Typography variant="h5" fontWeight={600} mt={2} mb={1}>
                  {p.name}
                </Typography>
                <Typography
                  color="text.secondary"
                  fontSize={13}
                  sx={{ minHeight: 65, lineHeight: 1.8 }}
                >
                  {p.description}
                </Typography>
                <Typography variant="caption" display="block" my={2}>
                  {experiments.data?.filter((e) => e.projectId === p.id)
                    .length ?? 0}{" "}
                  experiments
                </Typography>
                <Button
                  component={Link}
                  to={`/projects/${p.id}`}
                  variant="outlined"
                  fullWidth
                >
                  Open project →
                </Button>
              </CardContent>
            </Card>
          ))}
          {!q.data?.length && !q.isLoading && (
            <Empty message="Create a project to begin your research workflow." />
          )}
        </Box>
      )}
      <Dialog
        open={!!draft}
        onClose={() => !isLoading && setDraft(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {draft?.id ? "Edit project" : "Create project"}
        </DialogTitle>
        <DialogContent>
          <Stack gap={2} pt={1}>
            <TextField
              label="Project name"
              required
              value={draft?.name ?? ""}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
            <TextField
              label="Description"
              multiline
              rows={3}
              value={draft?.description ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button disabled={isLoading} onClick={() => setDraft(null)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={isLoading || !draft?.name?.trim()}
            onClick={async () => {
              try {
                await save(draft!).unwrap();
                notify(draft?.id ? "Project updated." : "Project created.");
                setDraft(null);
              } catch (e) {
                notify(errorMessage(e), "error");
              }
            }}
          >
            {isLoading ? "Saving…" : "Save project"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
