import { Hono } from "hono";
import { handle } from "hono/vercel";
import { cors } from "hono/cors";
import { todoRoutes } from "@/api/todos";

const app = new Hono().basePath("/api");

app.use("/*", cors());

app.route("/todos", todoRoutes);

app.notFound((c) => {
  return c.json({ success: false, error: "Not Found" }, 404);
});

app.onError((err, c) => {
  console.error(err);
  return c.json({ success: false, error: "Internal Server Error" }, 500);
});

export const GET = handle(app);
export const POST = handle(app);
export const PATCH = handle(app);
export const DELETE = handle(app);
