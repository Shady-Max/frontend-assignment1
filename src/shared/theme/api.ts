import { baseApi } from "../api/baseApi";

export const themeApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    theme: b.query<{ dark: boolean }, void>({
      query: () => "/theme",
      providesTags: ["Theme"],
    }),
    setTheme: b.mutation<{ dark: boolean }, boolean>({
      query: (dark) => ({ url: "/theme", method: "PATCH", body: { dark } }),
      invalidatesTags: ["Theme"],
    }),
  }),
});

export const { useThemeQuery, useSetThemeMutation } = themeApi;
