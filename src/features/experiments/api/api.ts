import { baseApi } from "../../../shared/api/baseApi";
import type { Experiment, Resource, Run } from "../../../shared/domain/types";

export const experimentsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    resources: b.query<Resource[], void>({ query: () => "/resources" }),
    experiments: b.query<Experiment[], void>({
      query: () => "/experiments",
      providesTags: ["Experiments"],
    }),
    saveExperiment: b.mutation<Experiment, Partial<Experiment>>({
      query: ({ id, ...body }) => ({
        url: `/experiments${id ? `/${id}` : ""}`,
        method: id ? "PATCH" : "POST",
        body,
      }),
      invalidatesTags: ["Experiments"],
    }),
    deleteExperiment: b.mutation<void, string>({
      query: (id) => ({ url: `/experiments/${id}`, method: "DELETE" }),
      invalidatesTags: ["Experiments", "Runs", "Results"],
    }),
    runs: b.query<Run[], void>({
      query: () => "/runs",
      providesTags: ["Runs"],
    }),
    startRun: b.mutation<Run, { experimentId: string; fail: boolean }>({
      query: (body) => ({ url: "/runs", method: "POST", body }),
      invalidatesTags: ["Runs", "Results"],
    }),
    cancelRun: b.mutation<Run, string>({
      query: (id) => ({ url: `/runs/${id}/cancel`, method: "POST", body: {} }),
      invalidatesTags: ["Runs"],
    }),
  }),
});

export const {
  useResourcesQuery,
  useExperimentsQuery,
  useSaveExperimentMutation,
  useDeleteExperimentMutation,
  useRunsQuery,
  useStartRunMutation,
  useCancelRunMutation,
} = experimentsApi;
