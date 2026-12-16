import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Aggregate } from "../../../shared/domain/types";

export interface ResultRow extends Aggregate {
  label: string;
  modelName: string;
  methodName: string;
}

export function ResultsView({
  rows,
  metric,
}: {
  rows: ResultRow[];
  metric: string;
}) {
  return (
    <>
      <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
        <Typography fontWeight={600}>Synthetic {metric} means</Typography>
        <Box height={300} mt={2}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={rows.map((r) => ({
                ...r,
                chartLabel: `${r.label[0]} / ${r.modelName} / ${r.methodName}`,
              }))}
              margin={{ bottom: 65, left: -10, right: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="chartLabel"
                fontSize={10}
                interval={0}
                angle={-25}
                textAnchor="end"
              />
              <YAxis domain={[0, 1]} fontSize={11} />
              <Tooltip />
              <Bar
                dataKey="value"
                name="Synthetic mean"
                fill="#628d72"
                radius={[4, 4, 0, 0]}
                maxBarSize={60}
              />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Paper>
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              {[
                "Execution",
                "Model",
                "Method",
                "Mean",
                "Std. deviation",
                "Samples",
              ].map((h) => (
                <TableCell key={h}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r, i) => (
              <TableRow key={i}>
                <TableCell>{r.label}</TableCell>
                <TableCell>{r.modelName}</TableCell>
                <TableCell>{r.methodName}</TableCell>
                <TableCell>{r.value.toFixed(4)}</TableCell>
                <TableCell>{r.std.toFixed(4)}</TableCell>
                <TableCell>{r.sampleCount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
