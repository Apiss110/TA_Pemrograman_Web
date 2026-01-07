import { useEffect, useState } from "react";
import api from "../api/api";
import TransactionForm from "../components/TransactionsForm";
import TransactionsTable from "../components/TransactionsTable";

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await api.get("/transactions");
      setTransactions(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  return (
    <div className="page" style={{ maxWidth: 1000 }}>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h1 style={{ margin: 0 }}>Transactions</h1>

        <span
          style={{
            background: "#f1f5f9",
            padding: "6px 12px",
            borderRadius: 999,
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          Total: {transactions.length}
        </span>
      </div>

      {/* CREATE TRANSACTION */}
      <div
        style={{
          background: "#fff",
          padding: 24,
          borderRadius: 12,
          boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
          marginBottom: 24,
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: 12 }}>
          Create Transaction
        </h3>

        <TransactionForm refresh={fetchTransactions} />
      </div>

      {/* TRANSACTION LIST */}
      <div
        style={{
          background: "#fff",
          padding: 24,
          borderRadius: 12,
          boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: 12 }}>
          Transaction History
        </h3>

        {loading ? (
          <p>Loading transactions...</p>
        ) : transactions.length === 0 ? (
          <p style={{ textAlign: "center", opacity: 0.6 }}>
            Belum ada transaksi
          </p>
        ) : (
          <TransactionsTable
            transactions={transactions}
            refresh={fetchTransactions}
          />
        )}
      </div>
    </div>
  );
}
