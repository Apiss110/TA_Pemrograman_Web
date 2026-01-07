import { useState } from "react";
import api from "../api/api";

export default function ProductsTable({
  products,
  categories,
  onEdit,
  refresh,
}) {
  const [stockInput, setStockInput] = useState({});

  const getCategoryName = (id) => {
    const cat = categories.find((c) => c.id === id);
    return cat ? cat.name : "-";
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(price);
  };

  const handleDelete = async (id) => {
    const ok = confirm("Yakin mau hapus product ini?");
    if (!ok) return;

    try {
      await api.delete(`/products/${id}`);
      alert("Product berhasil dihapus");
      refresh();
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus product");
    }
  };

  const handleAddStock = async (id) => {
    const qty = Number(stockInput[id]);

    if (!qty || qty <= 0) {
      alert("Stock harus lebih dari 0");
      return;
    }

    try {
      await api.patch(`/products/${id}/stock`, {
        stock: qty,
      });

      alert("Stock berhasil ditambahkan");
      setStockInput({});
      refresh();
    } catch (err) {
      console.error(err);
      alert("Gagal menambah stock");
    }
  };

  if (!products.length) {
    return (
      <p style={{ opacity: 0.6 }}>
        Belum ada product. Tambahkan product pertama.
      </p>
    );
  }

  return (
    <table width="100%" cellPadding="10">
      <thead>
        <tr>
          <th align="left">Nama</th>
          <th align="left">Category</th>
          <th align="right">Harga</th>
          <th align="center">Stock</th>
          <th align="center">Tambah Stock</th>
          <th align="center">Aksi</th>
        </tr>
      </thead>

      <tbody>
        {products.map((p) => (
          <tr key={p.id}>
            <td>{p.name}</td>
            <td>{getCategoryName(p.category_id)}</td>
            <td align="right">{formatPrice(p.price)}</td>

            <td align="center">
              {p.stock === 0 ? (
                <span style={{ color: "red", fontWeight: 600 }}>
                  Habis
                </span>
              ) : (
                p.stock
              )}
            </td>

            <td align="center">
              <input
                type="number"
                min="1"
                style={{ width: 70 }}
                value={stockInput[p.id] || ""}
                onChange={(e) =>
                  setStockInput({
                    ...stockInput,
                    [p.id]: e.target.value,
                  })
                }
              />
              <button
                style={{ marginLeft: 6 }}
                onClick={() => handleAddStock(p.id)}
              >
                +
              </button>
            </td>

            <td align="center">
              <button onClick={() => onEdit(p)}>Edit</button>{" "}
              <button onClick={() => handleDelete(p.id)}>
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
