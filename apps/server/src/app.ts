import "dotenv/config";
import express from "express";
import cors from "cors";
import { and, count, desc, eq, like } from "drizzle-orm";
import { db, runMigrations, sqlite } from "./db";
import { todos, users, type NewTodo } from "./db/schema";
import { z } from "zod";

export async function seedIfEmpty() {
  const existingUsers = sqlite.prepare("select count(*) as c from users").get() as { c: number };
  if (existingUsers.c === 0) {
    const demoUsers = [
      { name: "Ada Lovelace", email: "ada@example.com" },
      { name: "Grace Hopper", email: "grace@example.com" },
    ];
    const inserted = db.insert(users).values(demoUsers).returning({ id: users.id }).all();
    const [ada, grace] = inserted.map((u) => u.id);
    db.insert(todos)
      .values([
        { userId: ada, title: "Explore Drizzle schemas", completed: true, priority: 2 },
        { userId: ada, title: "Write typed queries", priority: 1 },
        { userId: grace, title: "Build a React Router UI", priority: 0 },
      ])
      .run();
  }
}

export async function createApp({ seed = true }: { seed?: boolean } = {}) {
  // Ensure schema exists
  runMigrations();
  if (seed) await seedIfEmpty();

  const app = express();
  app.use(cors());
  app.use(express.json());

  // Health
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // Todos list with filters
  app.get("/api/todos", async (req, res) => {
    const q = z
      .object({
        search: z.string().optional(),
        completed: z.enum(["true", "false"]).optional(),
        userId: z.coerce.number().optional(),
      })
      .parse(req.query);

    const where = [
      q.search ? like(todos.title, `%${q.search}%`) : undefined,
      q.completed ? eq(todos.completed, q.completed === "true") : undefined,
      q.userId ? eq(todos.userId, q.userId) : undefined,
    ].filter(Boolean);

    const items = await db
      .select({
        id: todos.id,
        title: todos.title,
        priority: todos.priority,
        completed: todos.completed,
        createdAt: todos.createdAt,
        userId: todos.userId,
      })
      .from(todos)
      .where(where.length ? and(...(where as any)) : undefined)
      .orderBy(desc(todos.priority), desc(todos.createdAt));

    res.json(items);
  });

  // Todos with user join
  app.get("/api/todos/full", async (req, res) => {
    const q = z
      .object({
        search: z.string().optional(),
        completed: z.enum(["true", "false"]).optional(),
        userId: z.coerce.number().optional(),
      })
      .parse(req.query);

    const where = [
      q.search ? like(todos.title, `%${q.search}%`) : undefined,
      q.completed ? eq(todos.completed, q.completed === "true") : undefined,
      q.userId ? eq(todos.userId, q.userId) : undefined,
    ].filter(Boolean);

    const rows = await db
      .select({
        id: todos.id,
        title: todos.title,
        priority: todos.priority,
        completed: todos.completed,
        createdAt: todos.createdAt,
        userId: users.id,
        userName: users.name,
        userEmail: users.email,
      })
      .from(todos)
      .innerJoin(users, eq(users.id, todos.userId))
      .where(where.length ? and(...(where as any)) : undefined)
      .orderBy(desc(todos.priority), desc(todos.createdAt));

    res.json(rows);
  });

  // Create todo
  app.post("/api/todos", async (req, res) => {
    const body = z
      .object({ title: z.string().min(1), userId: z.number().int(), priority: z.number().int().min(0).max(2).optional() })
      .parse(req.body);
    const payload: NewTodo = { title: body.title, userId: body.userId, completed: false, priority: body.priority ?? 0 } as any;
    const inserted = await db.insert(todos).values(payload).returning().get();
    res.status(201).json(inserted);
  });

  // Toggle/patch todo
  app.patch("/api/todos/:id", async (req, res) => {
    const id = z.coerce.number().int().parse(req.params.id);
    const body = z
      .object({ title: z.string().optional(), completed: z.boolean().optional(), priority: z.number().int().min(0).max(2).optional() })
      .parse(req.body);

    const updated = await db
      .update(todos)
      .set(body)
      .where(eq(todos.id, id))
      .returning()
      .get();
    res.json(updated);
  });

  // Delete todo
  app.delete("/api/todos/:id", async (req, res) => {
    const id = z.coerce.number().int().parse(req.params.id);
    await db.delete(todos).where(eq(todos.id, id)).run();
    res.status(204).end();
  });

  // Users list + counts
  app.get("/api/users", async (_req, res) => {
    const rows = await db
      .select({ id: users.id, name: users.name, email: users.email })
      .from(users);

    const counts = await db
      .select({ userId: todos.userId, count: count() })
      .from(todos)
      .groupBy(todos.userId);

    const withCounts = rows.map((u) => ({
      ...u,
      todoCount: counts.find((c) => c.userId === u.id)?.count ?? 0,
    }));
    res.json(withCounts);
  });

  return app;
}

