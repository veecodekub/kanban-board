import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { db } from "@/db";
import { todos } from "@/db/schema";
import { eq } from "drizzle-orm";

const createTodoSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().nullable().optional(),
});

const updateTodoSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().nullable().optional(),
  completed: z.boolean().optional(),
});

export const todoRoutes = new Hono()

  // GET /api/todos - List all todos (optional ?completed=true/false)
  .get("/", async (c) => {
    const completedParam = c.req.query("completed");

    let result;
    if (completedParam === "true") {
      result = await db
        .select()
        .from(todos)
        .where(eq(todos.completed, true));
    } else if (completedParam === "false") {
      result = await db
        .select()
        .from(todos)
        .where(eq(todos.completed, false));
    } else {
      result = await db.select().from(todos);
    }

    return c.json({ success: true, data: result });
  })

  // GET /api/todos/:id - Get a single todo
  .get("/:id", async (c) => {
    const id = c.req.param("id");

    const result = await db
      .select()
      .from(todos)
      .where(eq(todos.id, id));

    if (result.length === 0) {
      return c.json({ success: false, error: "Todo not found" }, 404);
    }

    return c.json({ success: true, data: result[0] });
  })

  // POST /api/todos - Create a new todo
  .post("/", zValidator("json", createTodoSchema), async (c) => {
    const body = c.req.valid("json");

    const result = await db
      .insert(todos)
      .values({
        title: body.title,
        description: body.description ?? null,
      })
      .returning();

    return c.json({ success: true, data: result[0] }, 201);
  })

  // PATCH /api/todos/:id - Update a todo
  .patch("/:id", zValidator("json", updateTodoSchema), async (c) => {
    const id = c.req.param("id");
    const body = c.req.valid("json");

    const existing = await db
      .select()
      .from(todos)
      .where(eq(todos.id, id));

    if (existing.length === 0) {
      return c.json({ success: false, error: "Todo not found" }, 404);
    }

    const result = await db
      .update(todos)
      .set({
        ...body,
        updatedAt: new Date(),
      })
      .where(eq(todos.id, id))
      .returning();

    return c.json({ success: true, data: result[0] });
  })

  // DELETE /api/todos/:id - Delete a todo
  .delete("/:id", async (c) => {
    const id = c.req.param("id");

    const existing = await db
      .select()
      .from(todos)
      .where(eq(todos.id, id));

    if (existing.length === 0) {
      return c.json({ success: false, error: "Todo not found" }, 404);
    }

    await db.delete(todos).where(eq(todos.id, id));

    return c.json({ success: true, data: { id } });
  });
