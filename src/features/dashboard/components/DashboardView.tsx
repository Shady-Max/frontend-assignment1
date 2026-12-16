import { Link } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import Add from "@mui/icons-material/Add";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { Experiment, Project, Run } from "../../../shared/domain/types";
import { isActive } from "../../../shared/domain/rules";
import { Empty, PageHeading, Status } from "../../../shared/components/common";

export function DashboardView({
  name,
  projects,
  experiments,
  runs,
}: {
  name: string;
  projects: Project[];
  experiments: Experiment[];
  runs: Run[];
}) {
  const active = runs.filter(isActive).length;
  const completed = runs.filter((r) => r.status === "Completed").length;
  const failed = runs.filter((r) => r.status === "Failed").length;
  const distribution = ["Completed", "Running", "Queued", "Failed", "Cancelled"]
    .map((name, i) => ({
      name,
      value: runs.filter((r) => r.status === name).length,
      color: ["#5e846b", "#b2c3a2", "#d4c89a", "#bd7c68", "#aab1ac"][i],
    }))
    .filter((x) => x.value);
  return (
    <>
      <PageHeading
        title={`Welcome back, ${name.split(" ")[0]}`}
        description="Your projects, experiments, and synthetic evaluation results."
        action={
          <Button
            component={Link}
            to="/experiments"
            variant="contained"
            startIcon={<Add />}
          >
            New experiment
          </Button>
        }
      />
      <Box className="research-banner">
        <Box>
          <Chip
            label="A FOCUSED RESEARCH WORKFLOW"
            size="small"
            sx={{
              bgcolor: "#ffffff12",
              color: "#d3dfc8",
              mb: 2,
              fontSize: 9,
              letterSpacing: 1,
            }}
          />
          <Typography
            variant="h5"
            sx={{ fontSize: 25, fontWeight: 500, mb: 1 }}
          >
            Configure. Execute. Compare.
          </Typography>
          <Typography sx={{ color: "#b7c9bb", fontSize: 13, lineHeight: 1.8 }}>
            Organize your research in projects, follow an experiment's progress,
            <br />
            and inspect synthetic evaluation values in one workspace.
          </Typography>
          <Button
            component={Link}
            to="/projects"
            sx={{ color: "#e0e9d7", p: 0, mt: 2 }}
          >
            Open your projects →
          </Button>
        </Box>
        <Box className="banner-art" aria-hidden="true">
          <span />
          <span />
          <span />
          <i>f(x)</i>
          <b>explain</b>
        </Box>
      </Box>
      <Box
        className="stat-grid"
        sx={{ gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))" }}
      >
        {[
          ["Projects", projects.length],
          ["Experiments", experiments.length],
          ["Active executions", active],
          ["Completed", completed],
          ["Failed", failed],
        ].map(([label, value]) => (
          <Paper variant="outlined" key={label} sx={{ p: 2.5 }}>
            <Typography fontSize={12} color="text.secondary">
              {label}
            </Typography>
            <Typography fontSize={32} fontWeight={600} mt={1}>
              {value}
            </Typography>
          </Paper>
        ))}
      </Box>
      <Box className="dashboard-middle">
        <Paper variant="outlined">
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            px={3}
            py={2}
          >
            <Box>
              <Typography fontWeight={600}>Recent experiments</Typography>
              <Typography fontSize={12} color="text.secondary">
                Latest configuration and execution status
              </Typography>
            </Box>
            <Button component={Link} to="/experiments">
              View all →
            </Button>
          </Stack>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  {["Experiment / project", "Latest execution", "Open"].map(
                    (h) => (
                      <TableCell key={h}>{h}</TableCell>
                    ),
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {[...experiments]
                  .sort((a, b) => b.updatedAt - a.updatedAt)
                  .slice(0, 5)
                  .map((e) => {
                    const latest = runs.find((r) => r.experimentId === e.id);
                    return (
                      <TableRow key={e.id}>
                        <TableCell>
                          <Typography fontSize={13} fontWeight={600}>
                            {e.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {projects.find((p) => p.id === e.projectId)?.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {latest ? (
                            <Status status={latest.status} />
                          ) : (
                            "No execution"
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            component={Link}
                            to={
                              latest?.status === "Completed"
                                ? `/results?run=${latest.id}`
                                : `/experiments/${e.id}`
                            }
                          >
                            {latest?.status === "Completed"
                              ? "Results"
                              : "Experiment"}{" "}
                            →
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </TableContainer>
          {!experiments.length && (
            <Empty message="Create a project and configure your first experiment." />
          )}
        </Paper>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography fontWeight={600}>Execution status</Typography>
          <Box height={210} position="relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distribution}
                  dataKey="value"
                  innerRadius={58}
                  outerRadius={80}
                  paddingAngle={4}
                  stroke="none"
                >
                  {distribution.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <Box
              position="absolute"
              top="50%"
              left="50%"
              sx={{
                transform: "translate(-50%,-50%)",
                textAlign: "center",
                pointerEvents: "none",
              }}
            >
              <Typography fontSize={28} fontWeight={600}>
                {runs.length}
              </Typography>
              <Typography fontSize={10} color="text.secondary">
                TOTAL
              </Typography>
            </Box>
          </Box>
          <Stack gap={1}>
            {distribution.map((d) => (
              <Stack
                key={d.name}
                direction="row"
                justifyContent="space-between"
              >
                <Typography fontSize={12} color="text.secondary">
                  <span
                    className="legend-dot"
                    style={{ background: d.color }}
                  />
                  {d.name}
                </Typography>
                <Typography fontSize={12}>{d.value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Paper>
      </Box>
      <Paper variant="outlined" sx={{ p: 2, mt: 3 }}>
        <Typography color="text.secondary" fontSize={12}>
          Synthetic demonstration only. No scientific measurement or neural
          network execution is performed.
        </Typography>
      </Paper>
    </>
  );
}
