import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import ArrowForward from "@mui/icons-material/ArrowForward";
import { useNavigate } from "react-router-dom";
import { useProfilesQuery, useSelectProfileMutation } from "../api/api";
import { setUser } from "../model/slice";
import { useAppDispatch } from "../../../shared/hooks/store";
import { baseApi } from "../../../shared/api/baseApi";
import { AsyncState, errorMessage } from "../../../shared/components/common";
import { useFeedback } from "../../../shared/hooks/useFeedback";

export function LoginPage() {
  const q = useProfilesQuery();
  const [select, { isLoading, error }] = useSelectProfileMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const notify = useFeedback();
  return (
    <Box className="login-shell">
      <Box className="login-story">
        <Typography className="brand">◈ XAIBench</Typography>
        <Box>
          <Typography className="eyebrow" color="#b5d4c5">
            ASSIGNMENT EDITION
          </Typography>
          <Typography variant="h2" fontWeight={600} mt={3} mb={3}>
            A clearer path
            <br />
            through research.
          </Typography>
          <Typography sx={{ maxWidth: 440, color: "#b9cec5", lineHeight: 1.9 }}>
            Organize projects, configure experiments, and compare synthetic
            evaluation results in a focused research workspace.
          </Typography>
          <Box mt={5} className="login-grid">
            <span>
              01
              <br />
              Configure
            </span>
            <span>
              02
              <br />
              Execute
            </span>
            <span>
              03
              <br />
              Compare
            </span>
          </Box>
        </Box>
        <Typography color="#b9cec5" fontSize={12}>
          Modular frontend architecture · Synthetic demonstration
        </Typography>
      </Box>
      <Box className="login-form">
        <Paper variant="outlined" sx={{ p: 4, maxWidth: 440, width: "100%" }}>
          <Typography className="eyebrow">YOUR PERSONAL WORKSPACE</Typography>
          <Typography variant="h4" fontWeight={700} mb={2}>
            Choose your profile
          </Typography>
          <Typography color="text.secondary" mb={3}>
            Each profile has separate projects and experiments.
          </Typography>
          <AsyncState
            loading={q.isLoading}
            error={q.error || error}
            retry={q.refetch}
          />
          <Stack gap={1.5}>
            {q.data?.map((p) => (
              <Button
                key={p.id}
                variant="outlined"
                disabled={isLoading}
                sx={{ p: 2, justifyContent: "space-between" }}
                endIcon={<ArrowForward />}
                onClick={async () => {
                  try {
                    const user = await select(p.id).unwrap();
                    dispatch(baseApi.util.resetApiState());
                    dispatch(setUser(user));
                    navigate("/", { replace: true });
                  } catch (e) {
                    notify(errorMessage(e), "error");
                  }
                }}
              >
                {p.name}
              </Button>
            ))}
          </Stack>
          <Typography
            variant="caption"
            display="block"
            mt={3}
            color="text.secondary"
          >
            Profile selection is simulated authentication. It provides no
            production security. Data stays in this browser.
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
}
