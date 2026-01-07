import { Outlet, NavLink } from "react-router-dom";

export default function MainLayout() {
  return (
    <div style={styles.wrapper}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>Lock Stock</h2>

        <nav style={styles.nav}>
          <NavLink to="/" style={styles.link}>Dashboard</NavLink>
          <NavLink to="/products" style={styles.link}>Products</NavLink>
          <NavLink to="/transactions" style={styles.link}>Transactions</NavLink>
        </nav>
      </aside>

      {/* Main Content */}
      <div style={styles.main}>
        <header style={styles.navbar}>
          <h3>Inventory System</h3>
        </header>

        <main style={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    display: "flex",
    minHeight: "100vh",
    background: "#f4f6f8",
  },
  sidebar: {
    width: 220,
    background: "#1f2937",
    color: "#fff",
    padding: 20,
  },
  logo: {
    marginBottom: 30,
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  link: {
    color: "#cbd5e1",
    textDecoration: "none",
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  navbar: {
    background: "#fff",
    padding: "12px 20px",
    borderBottom: "1px solid #e5e7eb",
  },
  content: {
    padding: 20,
  },
};
