import { createTheme, ThemeProvider, CssBaseline } from "@mui/material";
import type { ReactNode } from "react";
import { useMemo } from "react";
import { useThemeQuery } from "../../shared/theme/api";
import { useAppSelector } from "../../shared/hooks/store";
import { FeedbackProvider } from "./FeedbackProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  const user = useAppSelector((s) => s.auth.user);
  const { data } = useThemeQuery(undefined, { skip: !user });
  const dark = data?.dark ?? false;
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: dark ? "dark" : "light",
          primary: { main: dark ? "#91bea5" : "#315e4f" },
          secondary: { main: "#b79252" },
          background: {
            default: dark ? "#141e1b" : "#f6f7f4",
            paper: dark ? "#1c2a24" : "#ffffff",
          },
          text: {
            primary: dark ? "#e1e9e3" : "#21382f",
            secondary: dark ? "#9cb0a3" : "#748078",
          },
        },
        typography: {
          fontFamily: 'Inter, "Segoe UI", Arial, sans-serif',
          h4: { fontSize: "1.85rem", letterSpacing: "-.8px" },
          h5: { fontSize: "1.2rem" },
          button: { textTransform: "none", fontWeight: 600, fontSize: 13 },
        },
        shape: { borderRadius: 9 },
        components: {
          MuiPaper: {
            defaultProps: { elevation: 0 },
            styleOverrides: { root: { backgroundImage: "none" } },
          },
          MuiButton: {
            styleOverrides: {
              root: { boxShadow: "none", borderRadius: 6, padding: "9px 16px" },
            },
          },
          MuiTableCell: {
            styleOverrides: {
              root: {
                borderColor: dark ? "#334039" : "#e9ede7",
                fontSize: 13,
                padding: "16px",
              },
              head: {
                backgroundColor: dark ? "#24332c" : "#f9faf7",
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: ".6px",
                color: dark ? "#aabbb0" : "#78847a",
              },
            },
          },
          MuiTextField: { defaultProps: { size: "small" } },
          MuiChip: { styleOverrides: { root: { fontSize: 11 } } },
        },
      }),
    [dark],
  );
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div data-theme={dark ? "dark" : "light"}>
        <FeedbackProvider>{children}</FeedbackProvider>
      </div>
    </ThemeProvider>
  );
}
