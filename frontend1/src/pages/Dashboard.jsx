import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

export default function Dashboard() {
  const [summary, setSummary] = useState({
    products: 0,
    categories: 0,
    transactions: 0,
    lowStock: 0,
  });

  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const [p, c, t] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
        api.get("/transactions"),
      ]);

      const products = Array.isArray(p.data?.data) ? p.data.data : [];
      const categories = Array.isArray(c.data?.data) ? c.data.data : [];
      const transactions = Array.isArray(t.data?.data) ? t.data.data : [];

      const lowStock = products.filter(
        (p) => Number(p.stock) <= 5
      );

      setSummary({
        products: products.length,
        categories: categories.length,
        transactions: transactions.length,
        lowStock: lowStock.length,
      });

      setLowStockProducts(lowStock);
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <p style={{ opacity: 0.6 }}>Loading dashboard...</p>;
  }

  return (
    <div className="page">
      <h1>Dashboard</h1>

      {/* SUMMARY */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <SummaryCard title="Products" value={summary.products} />
        <SummaryCard title="Categories" value={summary.categories} />
        <SummaryCard title="Transactions" value={summary.transactions} />
        <SummaryCard title="Low Stock" value={summary.lowStock} danger />
      </div>

      {/* LOW STOCK */}
      <div className="card">
        <h3>Low Stock Alert</h3>

        {lowStockProducts.length === 0 ? (
          <p style={{ opacity: 0.6 }}>Semua stock aman</p>
        ) : (
          <table width="100%" cellPadding="8">
            <thead>
              <tr>
                <th align="left">Product</th>
                <th align="right">Stock</th>
              </tr>
            </thead>
            <tbody>
              {lowStockProducts.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td align="right">{p.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* QUICK ACTION */}
      <div style={{ marginTop: 24, display: "flex", gap: 12 }}>
        <Link className="btn" to="/products">
          + Add Product
        </Link>
        <Link className="btn" to="/transactions">
          + New Transaction
        </Link>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, danger }) {
  return (
    <div
      className="card"
      style={{
        borderLeft: danger
          ? "4px solid #dc2626"
          : "4px solid #2563eb",
      }}
    >
      <p style={{ opacity: 0.6 }}>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}
