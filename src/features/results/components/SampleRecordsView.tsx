import { memo, useState } from "react";
import {
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import type { SampleRecord } from "../../../shared/domain/types";

export interface SampleRow extends SampleRecord {
  modelName: string;
  methodName: string;
}

export const SampleRecordRow = memo(function SampleRecordRow({
  row,
  selected,
  onSelect,
}: {
  row: SampleRow;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <TableRow
      selected={selected}
      data-record-id={row.id}
      sx={{ height: 74, "& td": { whiteSpace: "nowrap" } }}
    >
      <TableCell>{row.sample}</TableCell>
      <TableCell>{row.modelName}</TableCell>
      <TableCell>{row.methodName}</TableCell>
      <TableCell>{row.value.toFixed(4)}</TableCell>
      <TableCell>
        <Button
          size="small"
          aria-label={`Select sample ${row.sample}, ${row.modelName}, ${row.methodName}`}
          aria-pressed={selected}
          onClick={() => onSelect(row.id)}
        >
          {selected ? "Selected" : "Inspect"}
        </Button>
      </TableCell>
    </TableRow>
  );
});

export const SampleRecordsView = memo(function SampleRecordsView({
  rows,
  selectedId,
  onSelect,
}: {
  rows: SampleRow[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  // Fixed-height window: viewport plus overscan, with native table spacer rows.
  const [scrollTop, setScrollTop] = useState(0);
  const start = Math.min(
    Math.max(0, Math.floor(scrollTop / 74) - 4),
    Math.max(0, rows.length - 14),
  );
  const end = Math.min(rows.length, start + 14);
  const spacer = (height: number) => (
    <TableRow aria-hidden="true">
      <TableCell colSpan={5} sx={{ height, p: 0, border: 0 }} />
    </TableRow>
  );
  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      sx={{ maxHeight: 520 }}
      tabIndex={0}
      aria-label="Scrollable sample records"
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
    >
      <Table
        stickyHeader
        aria-label="Sample-level results"
        aria-rowcount={rows.length + 1}
        sx={{ minWidth: 700, tableLayout: "fixed" }}
      >
        <TableHead>
          <TableRow>
            {["Sample", "Model", "Method", "Score", "Details"].map((label) => (
              <TableCell key={label}>{label}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {start > 0 && spacer(start * 74)}
          {rows.slice(start, end).map((row) => (
            <SampleRecordRow
              key={row.id}
              row={row}
              selected={row.id === selectedId}
              onSelect={onSelect}
            />
          ))}
          {end < rows.length && spacer((rows.length - end) * 74)}
        </TableBody>
      </Table>
    </TableContainer>
  );
});
