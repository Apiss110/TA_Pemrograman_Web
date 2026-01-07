import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const { pathname } = useLocation();

  const linkStyle = (path) => ({
    padding: "10px 16px",
    textDecoration: "none",
    fontWeight: pathname === path ? "bold" : "normal",
    borderBottom: pathname === path ? "2px solid black" : "none",
  });

  return (
    <nav style={{ marginBottom: 24 }}>
      <Link to="/categories" style={linkStyle("/categories")}>
        Categories
      </Link>
      <Link to="/products" style={linkStyle("/products")}>
        Products
      </Link>
      <Link to="/transactions" style={linkStyle("/transactions")}>
        Transactions
      </Link>
    </nav>
  );
}
