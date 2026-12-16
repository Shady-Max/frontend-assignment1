import { http, HttpResponse, delay } from "msw";
import { Backend, ApiError } from "../services/backend";
import { LocalRepository } from "../repositories/database";

export const handlers = [
  http.all("/api/*", async ({ request }) => {
    await delay(180);
    if (request.headers.get("x-demo-error") === "true")
      return HttpResponse.json(
        { message: "Controlled mock API error. Retry the request." },
        { status: 503 },
      );
    try {
      const body = ["GET", "DELETE"].includes(request.method)
        ? {}
        : await request.json();
      const result = new Backend(new LocalRepository(localStorage)).request(
        request.method,
        new URL(request.url).pathname.slice(5),
        request.headers.get("x-user"),
        body,
      );
      return new HttpResponse(JSON.stringify(result), {
        headers: { "Content-Type": "application/json" },
      });
    } catch (e) {
      return HttpResponse.json(
        {
          message:
            e instanceof Error ? e.message : "Unexpected mock API error.",
        },
        { status: e instanceof ApiError ? e.status : 400 },
      );
    }
  }),
];
