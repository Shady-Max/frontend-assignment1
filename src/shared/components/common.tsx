import { useState } from "react";
import type { ReactNode } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import type { RunStatus } from "../domain/types";

export function PageHeading({
  eyebrow = "RESEARCH WORKSPACE",
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      gap={2}
      justifyContent="space-between"
      alignItems={{ sm: "center" }}
      mb={4}
    >
      <Box>
        <Typography className="eyebrow">{eyebrow}</Typography>
        <Typography variant="h4" fontWeight={700} mb={1}>
          {title}
        </Typography>
        <Typography color="text.secondary">{description}</Typography>
      </Box>
      {action}
    </Stack>
  );
}

export function AsyncState({
  loading,
  error,
  retry,
}: {
  loading?: boolean;
  error?: unknown;
  retry?: () => unknown;
}) {
  if (loading)
    return (
      <Box py={5} textAlign="center">
        <CircularProgress size={28} />
        <Typography>Loading workspace…</Typography>
      </Box>
    );
  if (error)
    return (
      <Alert
        severity="error"
        action={retry && <Button onClick={() => retry()}>Retry</Button>}
      >
        {errorMessage(error)}
      </Alert>
    );
  return null;
}

export function errorMessage(e: unknown): string {
  if (e && typeof e === "object" && "data" in e) {
    const d = e.data as { message?: string };
    return d?.message ?? "Request failed. Please retry.";
  }
  return e instanceof Error ? e.message : "Request failed. Please retry.";
}

export function Status({ status }: { status: RunStatus }) {
  return (
    <Chip
      size="small"
      label={status}
      color={
        status === "Completed"
          ? "success"
          : status === "Failed"
            ? "error"
            : status === "Running"
              ? "primary"
              : "default"
      }
      variant="outlined"
    />
  );
}

export function Empty({
  message,
  action,
}: {
  message: string;
  action?: ReactNode;
}) {
  return (
    <Box textAlign="center" py={6}>
      <Typography color="text.secondary" mb={2}>
        {message}
      </Typography>
      {action}
    </Box>
  );
}

export function ConfirmButton({
  label,
  title,
  children,
  onConfirm,
  disabled = false,
  color = "error",
}: {
  label: string;
  title: string;
  children: ReactNode;
  onConfirm: () => Promise<unknown>;
  disabled?: boolean;
  color?: "error" | "primary" | "inherit";
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <Button color={color} disabled={disabled} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Dialog open={open} onClose={() => !busy && setOpen(false)}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          {children}
          {error && <Alert severity="error">{error}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button disabled={busy} onClick={() => setOpen(false)}>
            Keep
          </Button>
          <Button
            color={color}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm();
                setOpen(false);
              } catch (e) {
                setError(errorMessage(e));
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Working…" : "Confirm"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export const formatDate = (at: number) =>
  new Date(at).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export function SyntheticNotice() {
  return (
    <Alert severity="info" sx={{ mb: 3 }}>
      Synthetic demonstration · No inference or scientific evaluation is
      performed. Values are illustrative aggregate scores.
    </Alert>
  );
}
