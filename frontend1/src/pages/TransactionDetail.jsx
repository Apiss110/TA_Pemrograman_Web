import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/api";

export default function TransactionDetail() {
  const { id } = useParams();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/transactions/${id}`)
      .then((res) => {
        setTransaction(res.data.data);
      })
      .catch(() => {
        setError("Gagal mengambil detail transaksi");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Loading transaction...</p>;
  if (error) return <p>{error}</p>;
  if (!transaction) return <p>Transaction tidak ditemukan</p>;

  const formatRupiah = (num) =>
    "Rp " + Number(num).toLocaleString("id-ID");

  const formatDate = (date) =>
    new Date(date).toLocaleString("id-ID");

  return (
    <div className="page" style={{ maxWidth: 900 }}>
      {/* BACK */}
      <Link
        to="/transactions"
        style={{
          display: "inline-block",
          marginBottom: 16,
          textDecoration: "none",
          color: "#2563eb",
          fontWeight: 500,
        }}
      >
        ← Back to Transactions
      </Link>

      {/* CARD */}
      <div
        style={{
          background: "#fff",
          padding: 24,
          borderRadius: 12,
          boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
        }}
      >
        {/* HEADER */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <div>
            <h1 style={{ margin: 0 }}>
              Transaction #{transaction.id}
            </h1>
            <p style={{ margin: 0, opacity: 0.6 }}>
              {formatDate(transaction.transaction_date)}
            </p>
          </div>

          <span
            style={{
              background: "#dcfce7",
              color: "#166534",
              padding: "6px 14px",
              borderRadius: 999,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            COMPLETED
          </span>
        </div>

        {/* TABLE */}
        <table
          width="100%"
          style={{
            borderCollapse: "collapse",
          }}
        >
          <thead>
            <tr>
              {["Product", "Qty", "Harga", "Subtotal"].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: h === "Qty" ? "center" : "left",
                    padding: "10px 8px",
                    borderBottom: "2px solid #e5e7eb",
                    fontSize: 14,
                    opacity: 0.7,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {transaction.items.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: "center", padding: 16 }}>
                  Tidak ada item
                </td>
              </tr>
            ) : (
              transaction.items.map((item) => (
                <tr key={item.id}>
                  <td style={{ padding: "10px 8px" }}>{item.name}</td>
                  <td style={{ padding: "10px 8px", textAlign: "center" }}>
                    {item.quantity}
                  </td>
                  <td style={{ padding: "10px 8px" }}>
                    {formatRupiah(item.price)}
                  </td>
                  <td style={{ padding: "10px 8px" }}>
                    {formatRupiah(item.subtotal)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* TOTAL */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: 20,
          }}
        >
          <div
            style={{
              background: "#f8fafc",
              padding: "12px 20px",
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 18,
            }}
          >
            Total: {formatRupiah(transaction.total)}
          </div>
        </div>
      </div>
    </div>
  );
}
