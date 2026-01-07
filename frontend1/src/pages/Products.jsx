import { useEffect, useState } from "react";
import api from "../api/api";
import ProductForm from "../components/ProductsForm";
import ProductsTable from "../components/ProductsTable";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const fetchProducts = async () => {
    const res = await api.get("/products");
    setProducts(res.data.data || []);
  };

  const fetchCategories = async () => {
    const res = await api.get("/categories");
    setCategories(res.data.data || []);
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // 🔥 COMBINED FILTER: CATEGORY + SEARCH
  useEffect(() => {
    let result = [...products];

    // filter by category
    if (categoryFilter) {
      result = result.filter(
        (p) => String(p.category_id) === String(categoryFilter)
      );
    }

    // filter by search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((p) =>
        p.name.toLowerCase().includes(q)
      );
    }

    setFiltered(result);
  }, [products, search, categoryFilter]);

  return (
    <div className="page">
      <h1>Products</h1>

      {/* SEARCH */}
      <input
        placeholder="Cari product..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ padding: 8, width: "100%", marginBottom: 12 }}
      />

      {/* FILTER CATEGORY */}
      <select
        value={categoryFilter}
        onChange={(e) => setCategoryFilter(e.target.value)}
        style={{ padding: 8, width: "100%", marginBottom: 16 }}
      >
        <option value="">Semua Category</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.name}
          </option>
        ))}
      </select>

      <ProductForm
        categories={categories}
        editing={editing}
        setEditing={setEditing}
        refresh={fetchProducts}
      />

      <ProductsTable
        products={filtered}
        categories={categories}
        onEdit={setEditing}
        refresh={fetchProducts}
      />
    </div>
  );
}
