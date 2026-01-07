import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

export default function TransactionsTable() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await api.get("/transactions");
      setTransactions(res.data.data || []);
    } catch (error) {
      console.error(error);
      alert("Gagal mengambil data transaksi");
    } finally {
      setLoading(false);
    }
  };

  const formatRupiah = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(num);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  if (loading) {
    return (
      <div className="card">
        <p>Loading transactions...</p>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="card">
        <p style={{ opacity: 0.6 }}>
          Belum ada transaksi.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <table
        width="100%"
        style={{
          borderCollapse: "collapse",
        }}
      >
        <thead>
          <tr
            style={{
              background: "#f8fafc",
            }}
          >
            <th style={thStyle}>ID</th>
            <th style={thStyle}>Tanggal</th>
            <th
              style={{
                ...thStyle,
                textAlign: "right",
              }}
            >
              Total
            </th>
            <th
              style={{
                ...thStyle,
                textAlign: "center",
              }}
            >
              Aksi
            </th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((t) => (
            <tr
              key={t.id}
              style={{
                borderBottom:
                  "1px solid #e5e7eb",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background =
                  "#f9fafb")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background =
                  "transparent")
              }
            >
              <td style={tdStyle}>
                #{t.id}
              </td>

              <td style={tdStyle}>
                {formatDate(
                  t.transaction_date
                )}
              </td>

              <td
                style={{
                  ...tdStyle,
                  textAlign: "right",
                  fontWeight: 600,
                }}
              >
                {formatRupiah(t.total)}
              </td>

              <td
                style={{
                  ...tdStyle,
                  textAlign: "center",
                }}
              >
                <Link
                  to={`/transactions/${t.id}`}
                  style={{
                    textDecoration:
                      "none",
                    color: "#2563eb",
                    fontWeight: 500,
                  }}
                >
                  Detail
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const thStyle = {
  padding: "12px 8px",
  fontSize: 14,
  fontWeight: 600,
  borderBottom: "2px solid #e5e7eb",
};

const tdStyle = {
  padding: "12px 8px",
  fontSize: 14,
};
