import { useEffect, useState } from "react";
import { Check, Save } from "lucide-react";

export default function SettingsPage({ settings, onSaved }) {
  const [shopName, setShopName] = useState(
    () => localStorage.getItem("atelier_shop_name") || "BARBER & CO."
  );
  const [workHours, setWorkHours] = useState("09:00 - 21:00");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (settings) {
      setWorkHours(settings.workHours || "09:00 - 21:00");
      setAddress(settings.address || "");
      setPhone(settings.phone || "");
    }
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    localStorage.setItem("atelier_shop_name", shopName.trim() || "BARBER & CO.");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workHours, address, phone }),
      });
      if (res.ok) {
        await onSaved();
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="top-bar">
        <div>
          <h1 className="page-h1">
            Atelier <em>Sozlamalari</em>
          </h1>
          <p className="page-sub">
            Sartaroshxona nomi, manzil, ish vaqti va aloqa ma'lumotlari
          </p>
        </div>
      </div>

      <div className="glass-card" style={{ maxWidth: 680 }}>
        <div className="card-header">
          <h2 className="card-title">Klub rekvizitlari</h2>
          <span className="card-kicker">POSTGRESQL CONFIG</span>
        </div>

        <form className="card-body" onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="field">
              <label>Sartaroshxona nomi</label>
              <input
                className="luxury-input"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="BARBER & CO."
                required
              />
            </div>
            <div className="field">
              <label>Ish vaqti</label>
              <input
                className="luxury-input"
                value={workHours}
                onChange={(e) => setWorkHours(e.target.value)}
                placeholder="09:00 - 21:00"
                required
              />
            </div>
          </div>

          <div className="field">
            <label>Manzil</label>
            <input
              className="luxury-input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Toshkent sh., Amir Temur shoh ko'chasi 45"
              required
            />
          </div>

          <div className="field">
            <label>Aloqa raqami</label>
            <input
              className="luxury-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+998 90 123 45 67"
              required
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 8 }}>
            <button type="submit" className="btn-gold-solid" disabled={saving}>
              <Save size={15} />
              {saving ? "Saqlanmoqda..." : "Saqlash"}
            </button>
            {savedNotice && (
              <span
                className="mono-num"
                style={{
                  color: "var(--emerald)",
                  fontSize: 12,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Check size={15} />
                MUVAFFAQIYATLI SAQLANDI
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
