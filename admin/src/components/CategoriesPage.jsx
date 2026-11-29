import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";

export default function CategoriesPage({ categories, services, onReload }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const url = editingId
        ? `/api/categories/${editingId}`
        : "/api/categories";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      if (res.ok) {
        setName("");
        setDescription("");
        setEditingId(null);
        await onReload();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Kategoriyani o'chirmoqchimisiz?")) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) await onReload();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Kategoriyalar</h1>
          <p className="page-subtitle">
            Xizmat turlari va katalog bo'limlarini boshqarish
          </p>
        </div>
      </div>

      <div className="panel-card" style={{ marginBottom: 22 }}>
        <div className="panel-head">
          <h2 className="panel-title">
            {editingId ? "Kategoriyani tahrirlash" : "Yangi kategoriya qo'shish"}
          </h2>
          {editingId && (
            <button
              className="btn-ghost"
              onClick={() => {
                setEditingId(null);
                setName("");
                setDescription("");
              }}
            >
              <X size={14} />
              Bekor qilish
            </button>
          )}
        </div>
        <form className="panel-body" onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="field">
              <label>Kategoriya nomi</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masalan: SPA va Parvarish"
                required
              />
            </div>
            <div className="field">
              <label>Qisqacha izoh</label>
              <input
                className="input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Kategoriya ta'rifi..."
              />
            </div>
          </div>
          <button type="submit" className="btn-crimson" disabled={saving}>
            <Plus size={16} />
            {saving
              ? "Saqlanmoqda..."
              : editingId
              ? "Saqlash"
              : "Kategoriya qo'shish"}
          </button>
        </form>
      </div>

      <div className="panel-card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nomi</th>
                <th>Ta'rif</th>
                <th>Xizmatlar soni</th>
                <th>Amallar</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => {
                const count = services.filter(
                  (s) => s.category === cat.name
                ).length;
                return (
                  <tr key={cat.id}>
                    <td style={{ color: "var(--gold)", fontWeight: 700 }}>
                      #{cat.id}
                    </td>
                    <td style={{ fontWeight: 700 }}>{cat.name}</td>
                    <td style={{ color: "var(--muted)" }}>
                      {cat.description || "—"}
                    </td>
                    <td>
                      <span className="chip">{count} ta xizmat</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          className="btn-ghost"
                          onClick={() => {
                            setEditingId(cat.id);
                            setName(cat.name);
                            setDescription(cat.description || "");
                          }}
                        >
                          <Pencil size={13} />
                          Tahrirlash
                        </button>
                        <button
                          className="btn-danger-ghost"
                          onClick={() => handleDelete(cat.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
