import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";

const formatSum = (n) => `${Number(n || 0).toLocaleString("ru-RU")} so'm`;

const emptyBarber = {
  name: "",
  specialty: "Senior Barber",
  experience: "5 yil tajriba",
  quote: "",
  imageUrl: "",
  phone: "",
};

function Portrait({ src, alt }) {
  const [failed, setFailed] = useState(!src);
  return (
    <div
      className={`duotone-thumb ${failed ? "is-fallback" : ""}`}
      style={{ width: 52, height: 52, borderRadius: 14, flexShrink: 0 }}
    >
      {src && !failed && (
        <img src={src} alt={alt} onError={() => setFailed(true)} />
      )}
    </div>
  );
}

export default function BarbersPage({ barbers, onReload }) {
  const [form, setForm] = useState(emptyBarber);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const url = editingId ? `/api/barbers/${editingId}` : "/api/barbers";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, isActive: true }),
      });
      if (res.ok) {
        setForm(emptyBarber);
        setEditingId(null);
        await onReload();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (b) => {
    setEditingId(b.id);
    setForm({
      name: b.name || "",
      specialty: b.specialty || "",
      experience: b.experience || "",
      quote: b.quote || "",
      imageUrl: b.imageUrl || "",
      phone: b.phone || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Ustani o'chirmoqchimisiz?")) return;
    const res = await fetch(`/api/barbers/${id}`, { method: "DELETE" });
    if (res.ok) await onReload();
  };

  return (
    <div className="container-max">
      <div className="page-header">
        <div>
          <h1 className="page-h1">
            Ustalar <span className="serif-italic">CRUD</span>
          </h1>
          <p className="page-desc">
            Jamoa a'zolari, ixtisoslik, iqtibos va bajargan bronlar statistikasi
          </p>
        </div>
      </div>

      {/* Oxblood Form */}
      <div className="sheet-card-oxblood" style={{ marginBottom: 22 }}>
        <div className="panel-head">
          <h2 className="panel-title">
            {editingId ? "Ustani tahrirlash" : "Yangi usta qo'shish"}
          </h2>
          {editingId && (
            <button
              className="btn-outline-milk"
              onClick={() => {
                setEditingId(null);
                setForm(emptyBarber);
              }}
            >
              <X size={13} /> Bekor qilish
            </button>
          )}
        </div>
        <form className="panel-body" onSubmit={handleSubmit}>
          <div className="form-grid-3">
            <div className="field">
              <label>Usta ismi</label>
              <input
                className="ed-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Sardor"
                required
              />
            </div>
            <div className="field">
              <label>Ixtisoslik</label>
              <input
                className="ed-input"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                placeholder="Top Barber · Skin Fade"
              />
            </div>
            <div className="field">
              <label>Tajriba</label>
              <input
                className="ed-input"
                value={form.experience}
                onChange={(e) =>
                  setForm({ ...form, experience: e.target.value })
                }
                placeholder="7 yil tajriba"
              />
            </div>
          </div>

          <div className="form-grid-3">
            <div className="field">
              <label>Iqtibos</label>
              <input
                className="ed-input"
                value={form.quote}
                onChange={(e) => setForm({ ...form, quote: e.target.value })}
                placeholder="Klassika hech qachon modadan qolmaydi."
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
            <div className="field">
              <label>Telefon</label>
              <input
                className="ed-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+998 90 111 22 33"
              />
            </div>
          </div>

          <button type="submit" className="btn-foam" disabled={saving}>
            <Plus size={15} />
            {saving
              ? "Saqlanmoqda..."
              : editingId
              ? "Saqlash"
              : "Usta qo'shish"}
          </button>
        </form>
      </div>

      {/* Ink Barber Cards */}
      <div className="barber-cards">
        {barbers.map((b) => (
          <div key={b.id} className="barber-admin-card">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Portrait src={b.imageUrl} alt={b.name} />
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 20,
                    fontWeight: 700,
                  }}
                >
                  {b.name}
                </div>
                <div style={{ fontSize: 12, opacity: 0.72 }}>{b.specialty}</div>
                <div className="mono" style={{ fontSize: 10.5, color: "var(--foam)" }}>
                  {b.experience}
                </div>
              </div>
            </div>

            {b.quote && (
              <div
                className="serif-italic"
                style={{ fontSize: 15, opacity: 0.85, lineHeight: 1.3 }}
              >
                “{b.quote}”
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 0",
                borderTop: "1px dashed var(--oxblood-stitch)",
                borderBottom: "1px dashed var(--oxblood-stitch)",
              }}
            >
              <div>
                <div className="mono" style={{ fontSize: 10, opacity: 0.65 }}>
                  BRONLAR
                </div>
                <div className="mono" style={{ fontSize: 14, fontWeight: 700 }}>
                  {b.totalBookings} ta ({b.completedCount} yakun)
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="mono" style={{ fontSize: 10, opacity: 0.65 }}>
                  TUSHUM
                </div>
                <div
                  className="mono"
                  style={{ fontSize: 14, fontWeight: 700, color: "var(--foam)" }}
                >
                  {formatSum(b.totalRevenue)}
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span className="mono" style={{ fontSize: 11, opacity: 0.65 }}>
                {b.phone || "—"}
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  className="btn-outline-milk"
                  onClick={() => handleEdit(b)}
                >
                  <Pencil size={12} />
                </button>
                <button
                  className="btn-danger-oxblood"
                  onClick={() => handleDelete(b.id)}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
