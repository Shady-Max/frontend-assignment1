import { baseApi } from "../../../shared/api/baseApi";
import type { Results, SampleRecords } from "../../../shared/domain/types";

export const resultsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    results: b.query<Results, string>({
      query: (id) => `/runs/${id}/results`,
      providesTags: ["Results"],
    }),
    sampleRecords: b.query<SampleRecords, string>({
      query: (id) => `/runs/${id}/records`,
      providesTags: ["Results"],
    }),
  }),
});

export const { useResultsQuery, useSampleRecordsQuery } = resultsApi;
