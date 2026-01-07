import { useEffect, useState } from "react";
import api from "../api/api";

export default function CategoryForm({ editing, setEditing, refresh }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // isi form saat edit
  useEffect(() => {
    if (editing) {
      setName(editing.name || "");
      setDescription(editing.description || "");
    } else {
      setName("");
      setDescription("");
    }
  }, [editing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!name.trim()) {
      return; // validasi simpel, UX nanti dipoles
    }

    setSubmitting(true);
    try {
      const payload = { name, description };

      if (editing) {
        await api.put(`/categories/${editing.id}`, payload);
      } else {
        await api.post("/categories", payload);
      }

      refresh();
      setEditing(null);
      setName("");
      setDescription("");
    } catch (err) {
      console.error("Submit category error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        background: "#fff",
        padding: 20,
        borderRadius: 8,
        marginBottom: 24,
      }}
    >
      <h3 style={{ marginBottom: 12 }}>
        {editing ? "Edit Category" : "Tambah Category"}
      </h3>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 2fr auto auto",
          gap: 12,
          alignItems: "center",
        }}
      >
        <input
          placeholder="Category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : editing ? "Update" : "Create"}
        </button>

        {editing && (
          <button type="button" onClick={() => setEditing(null)}>
            Cancel
          </button>
        )}
      </form>
    </div>
  );
}
