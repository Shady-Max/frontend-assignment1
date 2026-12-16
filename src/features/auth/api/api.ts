import { baseApi } from "../../../shared/api/baseApi";
import type { User } from "../../../shared/domain/types";

export const authApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    profiles: b.query<User[], void>({ query: () => "/profiles" }),
    session: b.query<User | null, void>({ query: () => "/auth" }),
    selectProfile: b.mutation<User, string>({
      query: (profileId) => ({
        url: "/auth",
        method: "POST",
        body: { profileId },
      }),
    }),
    logout: b.mutation<void, void>({
      query: () => ({ url: "/auth", method: "DELETE" }),
    }),
  }),
});

export const {
  useProfilesQuery,
  useSessionQuery,
  useSelectProfileMutation,
  useLogoutMutation,
} = authApi;
