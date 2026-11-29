import { useState } from "react";
import { Pencil, Plus, Scissors, Trash2, X } from "lucide-react";

const formatSum = (n) => `${Number(n || 0).toLocaleString("ru-RU")} so'm`;

export default function BarbersPage({ barbers, onReload }) {
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("Master Barber");
  const [phone, setPhone] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const url = editingId ? `/api/barbers/${editingId}` : "/api/barbers";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, specialty, phone, isActive: true }),
      });
      if (res.ok) {
        setName("");
        setSpecialty("Master Barber");
        setPhone("");
        setEditingId(null);
        await onReload();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Ustani ro'yxatdan o'chirmoqchimisiz?")) return;
    const res = await fetch(`/api/barbers/${id}`, { method: "DELETE" });
    if (res.ok) await onReload();
  };

  return (
    <div>
      <div className="top-bar">
        <div>
          <h1 className="page-h1">
            Atelier <em>Ustalari</em>
          </h1>
          <p className="page-sub">
            Har bir ustaning bajargan bronlari soni va tushirgan daromadi
          </p>
        </div>
      </div>

      {/* Barber Cards Grid */}
      <div className="barber-cards-grid" style={{ marginBottom: 24 }}>
        {barbers.map((b) => (
          <div key={b.id} className="glass-card interactive barber-atelier-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    border: "1px solid var(--gold)",
                    background: "rgba(92, 22, 29, 0.35)",
                    display: "grid",
                    placeItems: "center",
                    color: "var(--gold-light)",
                  }}
                >
                  <Scissors size={18} strokeWidth={1.6} />
                </div>
                <div>
                  <div
                    className="serif-title"
                    style={{ fontSize: 22, fontWeight: 600 }}
                  >
                    {b.name}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    {b.specialty}
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
                padding: "12px 0",
                borderTop: "1px solid var(--border)",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>
                  Bronlar soni
                </div>
                <div
                  className="mono-num"
                  style={{ fontSize: 16, fontWeight: 700, marginTop: 3 }}
                >
                  {b.totalBookings} ta{" "}
                  <span style={{ fontSize: 11, color: "var(--emerald)" }}>
                    ({b.completedCount} yakun)
                  </span>
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>
                  Keltirgan tushum
                </div>
                <div
                  className="mono-num"
                  style={{
                    fontSize: 14.5,
                    fontWeight: 700,
                    color: "var(--gold)",
                    marginTop: 4,
                  }}
                >
                  {formatSum(b.totalRevenue)}
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span className="mono-num" style={{ fontSize: 11, color: "var(--muted)" }}>
                {b.phone || "—"}
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  className="btn-subtle"
                  onClick={() => {
                    setEditingId(b.id);
                    setName(b.name);
                    setSpecialty(b.specialty || "");
                    setPhone(b.phone || "");
                    window.scrollTo({
                      top: document.body.scrollHeight,
                      behavior: "smooth",
                    });
                  }}
                >
                  <Pencil size={12} />
                </button>
                <button
                  className="btn-oxblood"
                  onClick={() => handleDelete(b.id)}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Barber Form */}
      <div className="glass-card">
        <div className="card-header">
          <h2 className="card-title">
            {editingId ? "Usta ma'lumotlarini tahrirlash" : "Yangi usta qo'shish"}
          </h2>
          {editingId && (
            <button
              className="btn-subtle"
              onClick={() => {
                setEditingId(null);
                setName("");
                setSpecialty("Master Barber");
                setPhone("");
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
              <label>Usta ismi</label>
              <input
                className="luxury-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masalan: Sardor"
                required
              />
            </div>
            <div className="field">
              <label>Mutaxassisligi</label>
              <input
                className="luxury-input"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="Top Barber · Skin Fade"
              />
            </div>
            <div className="field">
              <label>Telefon raqami</label>
              <input
                className="luxury-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
              />
            </div>
          </div>
          <button type="submit" className="btn-gold-solid" disabled={saving}>
            <Plus size={15} />
            {saving
              ? "Saqlanmoqda..."
              : editingId
              ? "Saqlash"
              : "Usta qo'shish"}
          </button>
        </form>
      </div>
    </div>
  );
}
