import { baseApi } from "../../../shared/api/baseApi";
import type { Results } from "../../../shared/domain/types";

export const resultsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    results: b.query<Results, string>({
      query: (id) => `/runs/${id}/results`,
      providesTags: ["Results"],
    }),
  }),
});

export const { useResultsQuery } = resultsApi;
