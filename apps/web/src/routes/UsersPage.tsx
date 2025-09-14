import { useEffect, useState } from "react";

type User = {
  id: number;
  name: string;
  email: string;
  todoCount: number;
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    (async () => {
      const data = await fetch("/api/users").then((r) => r.json());
      setUsers(data);
    })();
  }, []);

  return (
    <div>
      <h2>Users</h2>
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left" }}>Name</th>
            <th style={{ textAlign: "left" }}>Email</th>
            <th>Todos</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td style={{ textAlign: "center" }}>{u.todoCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

