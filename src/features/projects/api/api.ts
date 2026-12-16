import { baseApi } from "../../../shared/api/baseApi";
import type { Project } from "../../../shared/domain/types";

export const projectsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    projects: b.query<Project[], void>({
      query: () => "/projects",
      providesTags: ["Projects"],
    }),
    saveProject: b.mutation<Project, Partial<Project>>({
      query: ({ id, ...body }) => ({
        url: `/projects${id ? `/${id}` : ""}`,
        method: id ? "PATCH" : "POST",
        body,
      }),
      invalidatesTags: ["Projects"],
    }),
    deleteProject: b.mutation<void, string>({
      query: (id) => ({ url: `/projects/${id}`, method: "DELETE" }),
      invalidatesTags: ["Projects", "Experiments", "Runs", "Results"],
    }),
  }),
});

export const {
  useProjectsQuery,
  useSaveProjectMutation,
  useDeleteProjectMutation,
} = projectsApi;
