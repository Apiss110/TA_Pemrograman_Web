import { useEffect, useState } from "react";
import api from "../api/api";

export default function TransactionForm({ refresh }) {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // fetch products (WAJIB ada stock)
  useEffect(() => {
    api.get("/products").then((res) => {
      setProducts(res.data.data || []);
    });
  }, []);

  const selectedProduct = products.find(
    (p) => String(p.id) === String(productId)
  );

  // add item ke cart (VALIDASI STOCK)
  const addItem = () => {
    if (!selectedProduct) {
      alert("Pilih product dulu");
      return;
    }

    if (qty <= 0) {
      alert("Quantity harus lebih dari 0");
      return;
    }

    if (qty > selectedProduct.stock) {
      alert("Stock tidak mencukupi");
      return;
    }

    const existing = cart.find(
      (i) => i.product_id === selectedProduct.id
    );

    if (existing) {
      const newQty = existing.qty + Number(qty);

      if (newQty > selectedProduct.stock) {
        alert("Total quantity melebihi stock");
        return;
      }

      setCart((prev) =>
        prev.map((i) =>
          i.product_id === selectedProduct.id
            ? { ...i, qty: newQty }
            : i
        )
      );
    } else {
      setCart((prev) => [
        ...prev,
        {
          product_id: selectedProduct.id,
          name: selectedProduct.name,
          price: selectedProduct.price,
          stock: selectedProduct.stock,
          qty: Number(qty),
        },
      ]);
    }

    setProductId("");
    setQty(1);
  };

  // hapus item
  const removeItem = (id) => {
    setCart((prev) => prev.filter((i) => i.product_id !== id));
  };

  // total
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  // submit transaction
  const submitTransaction = async () => {
    if (cart.length === 0 || submitting) return;

    setSubmitting(true);
    try {
      await api.post("/transactions", {
        items: cart.map((i) => ({
          product_id: i.product_id,
          quantity: i.qty,
        })),
      });

      alert("Transaction berhasil");
      setCart([]);
      refresh();
    } catch (err) {
      alert(
        err?.response?.data?.message ||
          "Gagal menyimpan transaction"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card">
      <h3>Create Transaction</h3>

      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
        <select
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
        >
          <option value="">Pilih product</option>
          {products.map((p) => (
            <option
              key={p.id}
              value={p.id}
              disabled={p.stock === 0}
            >
              {p.name} (stock: {p.stock})
            </option>
          ))}
        </select>

        <input
          type="number"
          min="1"
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
        />

        <button onClick={addItem}>Add</button>
      </div>

      {cart.length === 0 ? (
        <p style={{ opacity: 0.6 }}>Belum ada item</p>
      ) : (
        <ul>
          {cart.map((item) => (
            <li key={item.product_id}>
              {item.name} × {item.qty} / {item.stock} — Rp{" "}
              {(item.price * item.qty).toLocaleString()}
              <button
                style={{ marginLeft: 8 }}
                onClick={() => removeItem(item.product_id)}
              >
                ❌
              </button>
            </li>
          ))}
        </ul>
      )}

      <p style={{ fontWeight: "bold" }}>
        Total: Rp {total.toLocaleString()}
      </p>

      <button
        onClick={submitTransaction}
        disabled={cart.length === 0 || submitting}
        style={{
          opacity: cart.length === 0 || submitting ? 0.5 : 1,
        }}
      >
        {submitting ? "Processing..." : "Submit Transaction"}
      </button>
    </div>
  );
}
