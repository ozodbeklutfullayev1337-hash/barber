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

function Thumb({ src, alt }) {
  const [failed, setFailed] = useState(!src);
  return (
    <div className={`duotone-thumb ${failed ? "is-fallback" : ""}`}>
      {src && !failed && (
        <img src={src} alt={alt} onError={() => setFailed(true)} />
      )}
    </div>
  );
}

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

  const handleEdit = (s) => {
    setEditingId(s.id);
    setForm({
      name: s.name || "",
      category: s.category || "Soch",
      oldPrice: s.oldPrice ?? "",
      newPrice: s.newPrice ?? "",
      duration: s.duration || "45 daqiqa",
      imageUrl: s.imageUrl || "",
      description: s.description || "",
      features: Array.isArray(s.features) ? s.features.join("\n") : "",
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
    <div className="container-max">
      <div className="page-header">
        <div>
          <h1 className="page-h1">
            Xizmatlar <span className="serif-italic">CRUD</span>
          </h1>
          <p className="page-desc">
            Yangi xizmat qo'shish, tahrirlash va o'chirish
          </p>
        </div>
      </div>

      {/* Oxblood Form Sheet */}
      <div className="sheet-card-oxblood" style={{ marginBottom: 22 }}>
        <div className="panel-head">
          <h2 className="panel-title">
            {editingId ? "Xizmatni tahrirlash" : "Yangi xizmat qo'shish"}
          </h2>
          {editingId && (
            <button
              className="btn-outline-milk"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              <X size={13} /> Bekor qilish
            </button>
          )}
        </div>
        <form className="panel-body" onSubmit={handleSubmit}>
          <div className="form-grid-3">
            <div className="field">
              <label>Xizmat nomi</label>
              <input
                className="ed-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Skin Fade"
                required
              />
            </div>
            <div className="field">
              <label>Kategoriya</label>
              <select
                className="ed-select"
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
                className="ed-input"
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
                className="ed-input"
                value={form.oldPrice}
                onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                placeholder="120000"
              />
            </div>
            <div className="field">
              <label>Yangi narx (so'm)</label>
              <input
                type="number"
                className="ed-input"
                value={form.newPrice}
                onChange={(e) => setForm({ ...form, newPrice: e.target.value })}
                placeholder="90000"
                required
              />
            </div>
            <div className="field">
              <label>Rasm URL</label>
              <input
                className="ed-input"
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
                className="ed-textarea"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Qisqacha ta'rif..."
              />
            </div>
            <div className="field">
              <label>Tarkibi (har bir band yangi qatorda)</label>
              <textarea
                rows={2}
                className="ed-textarea"
                value={form.features}
                onChange={(e) => setForm({ ...form, features: e.target.value })}
                placeholder={"Bosh yuvish\nUkladka"}
              />
            </div>
          </div>

          <button type="submit" className="btn-foam" disabled={saving}>
            <Plus size={15} />
            {saving
              ? "Saqlanmoqda..."
              : editingId
              ? "O'zgarishlarni saqlash"
              : "Xizmatni qo'shish"}
          </button>
        </form>
      </div>

      {/* Milk Table Sheet */}
      <div className="sheet-card-milk">
        <div className="panel-head">
          <h2 className="panel-title">Mavjud xizmatlar ({services.length})</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rasm</th>
                <th>Nomi</th>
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
                    <Thumb src={s.imageUrl} alt={s.name} />
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{s.name}</div>
                    <div
                      style={{
                        fontSize: 12,
                        opacity: 0.65,
                        maxWidth: 260,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {s.description}
                    </div>
                  </td>
                  <td>
                    <span className="item-tag">{s.category}</span>
                  </td>
                  <td className="mono" style={{ fontSize: 12 }}>
                    {s.duration}
                  </td>
                  <td
                    className="mono"
                    style={{
                      fontSize: 12,
                      opacity: 0.6,
                      textDecoration: s.oldPrice ? "line-through" : "none",
                    }}
                  >
                    {s.oldPrice ? formatSum(s.oldPrice) : "—"}
                  </td>
                  <td className="mono" style={{ fontWeight: 700 }}>
                    {formatSum(s.newPrice)}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        className="btn-outline-ink"
                        onClick={() => handleEdit(s)}
                      >
                        <Pencil size={12} /> Tahrirlash
                      </button>
                      <button
                        className="btn-danger-oxblood"
                        onClick={() => handleDelete(s.id)}
                      >
                        <Trash2 size={12} />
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
