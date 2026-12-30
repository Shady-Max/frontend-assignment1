import { Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Drawer,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import ScienceOutlined from "@mui/icons-material/ScienceOutlined";
import BarChartOutlined from "@mui/icons-material/BarChartOutlined";
import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import { useAppDispatch, useAppSelector } from "../../shared/hooks/store";
import { setUser, useLogoutMutation } from "../../features/auth";
import { useExecutions } from "../../features/experiments";
import { useSetThemeMutation, useThemeQuery } from "../../shared/theme/api";
import { useFeedback } from "../../shared/hooks/useFeedback";
import { AsyncState, errorMessage } from "../../shared/components/common";
import { baseApi } from "../../shared/api/baseApi";
import type { RunStatus } from "../../shared/domain/types";

const nav = [
  ["Dashboard", "/", DashboardOutlined],
  ["Projects", "/projects", FolderOutlined],
  ["Experiments", "/experiments", ScienceOutlined],
  ["Results", "/results", BarChartOutlined],
] as const;

export function WorkspaceLayout() {
  const user = useAppSelector((s) => s.auth.user)!;
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [logout, { isLoading }] = useLogoutMutation();
  const theme = useThemeQuery();
  const [setTheme] = useSetThemeMutation();
  const [mobile, setMobile] = useState(false);
  const notify = useFeedback();
  const runs = useExecutions();
  const previous = useRef<Record<string, RunStatus>>({});
  useEffect(() => {
    for (const run of runs.data ?? []) {
      const before = previous.current[run.id];
      if (
        before &&
        before !== run.status &&
        ["Completed", "Failed", "Cancelled"].includes(run.status)
      )
        notify(
          `${run.configuration.name}: ${run.status.toLowerCase()}.`,
          run.status === "Failed"
            ? "error"
            : run.status === "Cancelled"
              ? "info"
              : "success",
        );
      previous.current[run.id] = run.status;
    }
  }, [runs.data, notify]);
  const sidebar = (
    <Box className="sidebar-content">
      <Link className="brand sidebar-brand" to="/">
        ◈ XAIBench<span>ASSIGNMENT EDITION</span>
      </Link>
      <Box className="workspace-label">
        <span className="workspace-dot" />
        Personal research workspace
      </Box>
      <Typography className="nav-label">WORKSPACE</Typography>
      <nav>
        {nav.map(([label, to, Icon]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            onClick={() => setMobile(false)}
          >
            <Icon fontSize="small" />
            {label}
          </NavLink>
        ))}
      </nav>
      <Box flex={1} />
      <Box className="sidebar-note">
        <ScienceOutlined />
        <Typography fontSize={13} fontWeight={600}>
          Configure. Execute. Compare.
        </Typography>
        <Typography fontSize={12} sx={{ opacity: 0.65, mt: 0.5 }}>
          Five modules.
          <br />
          One focused research workflow.
        </Typography>
        <Chip
          label="SYNTHETIC DEMONSTRATION"
          size="small"
          sx={{ mt: 2, bgcolor: "#315049", color: "#c7ddc7", fontSize: 9 }}
        />
      </Box>
    </Box>
  );
  return (
    <Box className="app-shell">
      <Box className="desktop-sidebar">{sidebar}</Box>
      <Drawer
        open={mobile}
        onClose={() => setMobile(false)}
        sx={{
          "& .MuiDrawer-paper": {
            width: 246,
            bgcolor: "#172e2a",
            color: "white",
          },
        }}
      >
        {sidebar}
      </Drawer>
      <Box className="workspace-main">
        <Box component="header" className="topbar">
          <Stack direction="row" alignItems="center" gap={1}>
            <IconButton
              aria-label="Open navigation"
              sx={{ display: { md: "none" } }}
              onClick={() => setMobile(true)}
            >
              <MenuIcon />
            </IconButton>
            <Typography fontSize={13} color="text.secondary">
              Research workspace
            </Typography>
          </Stack>
          <Stack direction="row" gap={1} alignItems="center">
            <Tooltip title="Toggle theme">
              <IconButton
                aria-label="Toggle theme"
                onClick={async () => {
                  try {
                    await setTheme(!theme.data?.dark).unwrap();
                  } catch (e) {
                    notify(errorMessage(e), "error");
                  }
                }}
              >
                <DarkModeOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
            <Avatar
              sx={{
                width: 30,
                height: 30,
                fontSize: 12,
                bgcolor: "#dce6d4",
                color: "#34584b",
              }}
            >
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </Avatar>
            <Typography fontSize={12}>{user.name}</Typography>
            <Button
              disabled={isLoading}
              onClick={async () => {
                try {
                  await logout().unwrap();
                  dispatch(setUser(null));
                  dispatch(baseApi.util.resetApiState());
                  navigate("/", { replace: true });
                } catch (e) {
                  notify(errorMessage(e), "error");
                }
              }}
            >
              Switch profile / logout
            </Button>
          </Stack>
        </Box>
        <Box component="main" className="page-content">
          <Suspense fallback={<AsyncState loading />}>
            <Outlet />
          </Suspense>
        </Box>
        <Box component="footer" className="footer">
          <span>XAIBench · Synthetic research demonstration</span>
          <span>Assignment 1 · Modular frontend architecture</span>
        </Box>
      </Box>
    </Box>
  );
}
