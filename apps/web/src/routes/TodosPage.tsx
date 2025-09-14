import { FormEvent, useEffect, useMemo, useState } from "react";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
  userId: number;
  createdAt: number;
  priority: number;
  userName?: string;
};

type User = {
  id: number;
  name: string;
};

export default function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [userId, setUserId] = useState<number | "">("");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<number>(0);
  const [search, setSearch] = useState("");
  const [filterUser, setFilterUser] = useState<number | "">("");
  const [filterCompleted, setFilterCompleted] = useState<string | "">("");

  async function load() {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterUser !== "") params.set("userId", String(filterUser));
    if (filterCompleted !== "") params.set("completed", String(filterCompleted));
    const [td, us] = await Promise.all([
      fetch(`/api/todos/full?${params}`).then((r) => r.json()),
      fetch(`/api/users`).then((r) => r.json()),
    ]);
    setTodos(td);
    setUsers(us);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filterUser, filterCompleted]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title || userId === "") return;
    await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, userId, priority }),
    });
    setTitle("");
    setPriority(0);
    await load();
  }

  async function toggle(todo: Todo) {
    await fetch(`/api/todos/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed }),
    });
    await load();
  }

  async function del(todo: Todo) {
    await fetch(`/api/todos/${todo.id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <section>
        <h2>Add Todo</h2>
        <form onSubmit={onSubmit} style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            data-testid="title-input"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ flex: 1 }}
          />
          <label>
            Priority:
            <select data-testid="priority-select" value={priority} onChange={(e) => setPriority(Number(e.target.value))}>
              <option value={0}>Low</option>
              <option value={1}>Med</option>
              <option value={2}>High</option>
            </select>
          </label>
          <select
            data-testid="user-select"
            value={userId}
            onChange={(e) => setUserId(e.target.value ? Number(e.target.value) : "")}
          >
            <option value="">Assign to…</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <button data-testid="create-button" type="submit" disabled={!title || userId === ""}>
            Create
          </button>
        </form>
      </section>

      <section>
        <h2>Filters</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            placeholder="Search title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            value={filterUser}
            onChange={(e) => setFilterUser(e.target.value ? Number(e.target.value) : "")}
          >
            <option value="">All users</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <select
            value={filterCompleted}
            onChange={(e) => setFilterCompleted(e.target.value)}
          >
            <option value="">Any status</option>
            <option value="true">Completed</option>
            <option value="false">Active</option>
          </select>
        </div>
      </section>

      <section>
        <h2>Todos</h2>
        <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 8 }}>
          {todos.map((t) => (
            <li
              key={t.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: 8,
                border: "1px solid #ddd",
                borderRadius: 8,
              }}
            >
              <input type="checkbox" checked={t.completed} onChange={() => toggle(t)} />
              <span style={{ textDecoration: t.completed ? "line-through" : undefined }}>{t.title}</span>
              <span style={{ color: "#666" }}>• {t.userName ?? ""}</span>
              <span style={{ color: "#666" }}>• P{t.priority}</span>
              <span style={{ marginLeft: "auto", color: "#666" }}>#{t.id}</span>
              <button onClick={() => del(t)} style={{ marginLeft: 8 }}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
