import api from "../api/api";

export default function CategoryTable({ data, onEdit, refresh }) {
  if (!Array.isArray(data)) {
    return <p style={{ marginTop: 16 }}>Data categories rusak</p>;
  }

  if (data.length === 0) {
    return <p style={{ marginTop: 16 }}>Belum ada category</p>;
  }

    const handleDelete = async (id) => {
    if (!id) return;

    const confirmDelete = window.confirm(
      "Yakin mau hapus category ini?"
    );
    if (!confirmDelete) return;

    try {
      await api.delete(`/categories/${id}`);
      refresh();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };


  return (
    <table
      border="1"
      cellPadding="10"
      cellSpacing="0"
      style={{ width: "100%", marginTop: 16 }}
    >
      <thead>
        <tr>
          <th>No</th>
          <th>Nama</th>
          <th>Deskripsi</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody>
        {data.map((item, index) => (
          <tr key={item.id}>
            <td>{index + 1}</td>
            <td>{item.name}</td>
            <td>{item.description}</td>
            <td>
              <button onClick={() => onEdit(item)}>Edit</button>{" "}
              <button onClick={() => handleDelete(item.id)}style={{ marginLeft: 8 }}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
