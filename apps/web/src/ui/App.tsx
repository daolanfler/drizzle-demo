import { Link, NavLink, Outlet } from "react-router-dom";

export default function App() {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", margin: 24 }}>
      <header style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
          <h1 style={{ margin: 0 }}>Drizzle + React Router</h1>
        </Link>
        <nav style={{ display: "flex", gap: 12 }}>
          <NavLink to="/" end>Todos</NavLink>
          <NavLink to="/users">Users</NavLink>
        </nav>
      </header>
      <main style={{ marginTop: 24 }}>
        <Outlet />
      </main>
      <footer style={{ marginTop: 32, color: "#666" }}>
        API proxied from <code>http://localhost:3000</code>
      </footer>
    </div>
  );
}

