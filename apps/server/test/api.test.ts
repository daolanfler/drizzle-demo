import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";

process.env.DATABASE_FILE = ":memory:";

import { createApp, seedIfEmpty } from "../src/app";
import { runMigrations } from "../src/db";

let app: Awaited<ReturnType<typeof createApp>>;

beforeAll(async () => {
  runMigrations();
  await seedIfEmpty();
  app = await createApp({ seed: false });
});

describe("API", () => {
  it("health", async () => {
    const res = await request(app).get("/api/health").expect(200);
    expect(res.body.ok).toBe(true);
  });

  it("lists users with counts", async () => {
    const res = await request(app).get("/api/users").expect(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty("todoCount");
  });

  it("creates, toggles and deletes a todo", async () => {
    const users = await request(app).get("/api/users").expect(200).then(r => r.body);
    const userId = users[0].id as number;
    const created = await request(app)
      .post("/api/todos")
      .send({ title: "Test todo", userId, priority: 2 })
      .expect(201)
      .then(r => r.body);
    expect(created.title).toBe("Test todo");
    expect(created.priority).toBe(2);

    const patched = await request(app)
      .patch(`/api/todos/${created.id}`)
      .send({ completed: true })
      .expect(200)
      .then(r => r.body);
    expect(patched.completed).toBe(true);

    await request(app).delete(`/api/todos/${created.id}`).expect(204);
  });

  it("joins todos with user fields", async () => {
    const res = await request(app).get("/api/todos/full").expect(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty("userName");
  });
});

