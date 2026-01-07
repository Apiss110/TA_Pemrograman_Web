import { useEffect, useState } from "react";
import { useRef } from "react";
import api from "../api/api";
import CategoryForm from "../components/CategoryForm";
import CategoryTable from "../components/CategoryTable";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const formRef = useRef(null);
  const [message, setMessage] = useState("");


  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get("/categories");

      // bentuk API: { success: true, data: [] }
      setCategories(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (err) {
      console.error(err);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <div className="page">
      <h1>Categories</h1>

      <section className="card" ref={formRef}>
        <h3>{editing ? "Edit Category" : "Add Category"}</h3>
        <CategoryForm
          editing={editing}
          setEditing={setEditing}
          refresh={fetchCategories}
        />
      </section>

      <section className="card" ref={formRef}>
        <h3>Category List</h3>

        {loading ? (
          <p>Loading categories...</p>
        ) : (
        <CategoryTable
            data={categories}
            onEdit={(cat) => {
                setEditing(cat);
                formRef.current?.scrollIntoView({ behavior: "smooth" });
        }}
        refresh={fetchCategories}
    />
        )}
      </section>
      {message && <p className="message">{message}</p>}
    </div>
  );
}
