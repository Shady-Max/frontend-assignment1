import { useState } from "react";
import type { ReactNode } from "react";
import { Alert, Snackbar } from "@mui/material";
import { FeedbackContext } from "../../shared/hooks/useFeedback";

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{
    message: string;
    severity: "success" | "error" | "info";
  } | null>(null);
  return (
    <FeedbackContext.Provider
      value={(message, severity = "success") => setToast({ message, severity })}
    >
      {children}
      <Snackbar
        open={!!toast}
        autoHideDuration={4500}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={toast?.severity ?? "success"}
          onClose={() => setToast(null)}
          variant="filled"
        >
          {toast?.message}
        </Alert>
      </Snackbar>
    </FeedbackContext.Provider>
  );
}
