import { useEffect, useState } from "react";
import api from "../api/api";

export default function ProductForm({
  categories,
  editing,
  setEditing,
  refresh,
}) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // isi form saat edit / reset saat add
  useEffect(() => {
    if (editing) {
      setName(editing.name || "");
      setPrice(editing.price || "");
      setCategoryId(editing.category_id || "");
    } else {
      resetForm();
    }
  }, [editing]);

  const resetForm = () => {
    setName("");
    setPrice("");
    setCategoryId("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!name.trim() || !price || !categoryId) {
      alert("Semua field wajib diisi");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        price: Number(price),
        category_id: categoryId,
      };

      if (editing) {
        await api.put(`/products/${editing.id}`, payload);
        alert("Product berhasil diupdate");
      } else {
        await api.post("/products", payload);
        alert("Product berhasil ditambahkan");
      }

      setEditing(null);
      resetForm();
      refresh();
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan product, cek backend");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h3 style={{ marginBottom: 12, color: editing ? "#d97706" : "#111" }}>
        {editing ? "Edit Product" : "Tambah Product"}
      </h3>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr 2fr auto auto",
          gap: 12,
          alignItems: "center",
        }}
      >
        <input
          placeholder="Nama product"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="number"
          placeholder="Harga"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">Pilih category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <button disabled={submitting}>
          {submitting ? "Saving..." : editing ? "Update" : "Create"}
        </button>

        {editing && (
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              resetForm();
            }}
          >
            Cancel
          </button>
        )}
      </form>
    </div>
  );
}
