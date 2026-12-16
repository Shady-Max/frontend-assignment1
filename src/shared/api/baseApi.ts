import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: `${window.location.origin}/api`,
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as { auth: { user: { id: string } | null } };
      if (state.auth.user) headers.set("x-user", state.auth.user.id);
      return headers;
    },
  }),
  tagTypes: ["Projects", "Experiments", "Runs", "Results", "Theme"],
  endpoints: () => ({}),
});
