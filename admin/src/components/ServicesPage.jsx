import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";

const formatSum = (n) => `${Number(n || 0).toLocaleString("ru-RU")} so'm`;

const emptyForm = {
  name: "",
  category: "Soch",
  oldPrice: "",
  newPrice: "",
  duration: "45 daqiqa",
  imageUrl: "",
  description: "",
  features: "",
};

export default function ServicesPage({ services, categories, onReload }) {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        category: form.category,
        oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
        newPrice: Number(form.newPrice),
        duration: form.duration,
        imageUrl: form.imageUrl,
        description: form.description,
        features: form.features
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const url = editingId ? `/api/services/${editingId}` : "/api/services";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setForm(emptyForm);
        setEditingId(null);
        await onReload();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (service) => {
    setEditingId(service.id);
    setForm({
      name: service.name || "",
      category: service.category || "Soch",
      oldPrice: service.oldPrice ?? "",
      newPrice: service.newPrice ?? "",
      duration: service.duration || "45 daqiqa",
      imageUrl: service.imageUrl || "",
      description: service.description || "",
      features: Array.isArray(service.features)
        ? service.features.join("\n")
        : "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Ushbu xizmatni o'chirmoqchimisiz?")) return;
    const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
    if (res.ok) await onReload();
  };

  const categoryChoices =
    categories.length > 0
      ? categories.map((c) => c.name)
      : ["Soch", "Soqol", "Kombo"];

  return (
    <div>
      <div className="top-bar">
        <div>
          <h1 className="page-h1">
            Xizmatlar <em>Katalogi</em>
          </h1>
          <p className="page-sub">
            Menyudagi xizmatlar, narxlar va marosim tafsilotlarini boshqarish
          </p>
        </div>
      </div>

      {/* Dark Glass Form */}
      <div className="glass-card" style={{ marginBottom: 22 }}>
        <div className="card-header">
          <h2 className="card-title">
            {editingId ? "Xizmatni tahrirlash" : "Yangi xizmat qo'shish"}
          </h2>
          {editingId && (
            <button
              className="btn-subtle"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              <X size={14} />
              Bekor qilish
            </button>
          )}
        </div>
        <form className="card-body" onSubmit={handleSubmit}>
          <div className="form-grid-3">
            <div className="field">
              <label>Xizmat nomi</label>
              <input
                className="luxury-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Masalan: Skin Fade"
                required
              />
            </div>
            <div className="field">
              <label>Kategoriya</label>
              <select
                className="luxury-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categoryChoices.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Davomiyligi</label>
              <input
                className="luxury-input"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="45 daqiqa"
                required
              />
            </div>
          </div>

          <div className="form-grid-3">
            <div className="field">
              <label>Eski narx (ixtiyoriy)</label>
              <input
                type="number"
                className="luxury-input"
                value={form.oldPrice}
                onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                placeholder="120000"
              />
            </div>
            <div className="field">
              <label>Yangi narx (so'm)</label>
              <input
                type="number"
                className="luxury-input"
                value={form.newPrice}
                onChange={(e) => setForm({ ...form, newPrice: e.target.value })}
                placeholder="90000"
                required
              />
            </div>
            <div className="field">
              <label>Rasm URL</label>
              <input
                className="luxury-input"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/..."
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label>Ta'rif</label>
              <textarea
                rows={2}
                className="luxury-textarea"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Xizmat haqida qisqacha ma'lumot..."
              />
            </div>
            <div className="field">
              <label>Marosim bosqichlari (har bir band yangi qatordan)</label>
              <textarea
                rows={2}
                className="luxury-textarea"
                value={form.features}
                onChange={(e) => setForm({ ...form, features: e.target.value })}
                placeholder={"Bosh yuvish\nZamonaviy turmak\nUkladka"}
              />
            </div>
          </div>

          <button type="submit" className="btn-gold-solid" disabled={saving}>
            <Plus size={15} />
            {saving
              ? "Saqlanmoqda..."
              : editingId
              ? "O'zgarishlarni saqlash"
              : "Xizmatni qo'shish"}
          </button>
        </form>
      </div>

      {/* Luxury Table with Preview */}
      <div className="glass-card">
        <div className="card-header">
          <h2 className="card-title">Mavjud xizmatlar ({services.length})</h2>
          <span className="card-kicker">EDITORIAL MENU REGISTRY</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Preview</th>
                <th>Xizmat nomi</th>
                <th>Kategoriya</th>
                <th>Davomiyligi</th>
                <th>Eski narx</th>
                <th>Narx</th>
                <th>Amallar</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td>
                    <img className="thumb-img" src={s.imageUrl} alt={s.name} />
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{s.name}</div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--muted)",
                        maxWidth: 280,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {s.description}
                    </div>
                  </td>
                  <td>
                    <span className="service-chip">{s.category}</span>
                  </td>
                  <td className="mono-num" style={{ fontSize: 12 }}>
                    {s.duration}
                  </td>
                  <td
                    className="mono-num"
                    style={{
                      fontSize: 12,
                      color: "var(--muted)",
                      textDecoration: s.oldPrice ? "line-through" : "none",
                    }}
                  >
                    {s.oldPrice ? formatSum(s.oldPrice) : "—"}
                  </td>
                  <td
                    className="mono-num"
                    style={{ fontWeight: 700, color: "var(--gold)" }}
                  >
                    {formatSum(s.newPrice)}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        className="btn-subtle"
                        onClick={() => handleEdit(s)}
                      >
                        <Pencil size={13} />
                        Tahrirlash
                      </button>
                      <button
                        className="btn-oxblood"
                        onClick={() => handleDelete(s.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
