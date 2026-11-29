import { useMemo, useState } from "react";
import { RefreshCw, Search, Trash2 } from "lucide-react";

const STATUS_OPTIONS = [
  "Kutilmoqda",
  "Tasdiqlandi",
  "Yakunlandi",
  "Bekor qilindi",
];

const formatSum = (n) => `${Number(n || 0).toLocaleString("ru-RU")} so'm`;

export default function BookingsPage({
  bookings,
  onStatusChange,
  onDeleteBooking,
  onRefresh,
}) {
  const [filter, setFilter] = useState("Barchasi");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = filter === "Barchasi" || b.status === filter;
      const matchesQuery =
        !q ||
        b.user?.name?.toLowerCase().includes(q) ||
        b.user?.phone?.toLowerCase().includes(q) ||
        b.barber?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, filter, query]);

  return (
    <div>
      <div className="top-bar">
        <div>
          <h1 className="page-h1">
            Concierge <em>Desk</em>
          </h1>
          <p className="page-sub">
            Barcha tushgan bronlar · 1 klikda holatni o'zgartirish va nazorat
          </p>
        </div>

        <div className="top-actions">
          <div className="search-wrap">
            <Search size={14} />
            <input
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Mijoz ismi yoki telefon..."
            />
          </div>
          <button className="btn-gold-outline" onClick={onRefresh}>
            <RefreshCw size={14} />
            Yangilash
          </button>
        </div>
      </div>

      <div className="pill-row" style={{ marginBottom: 18 }}>
        {["Barchasi", ...STATUS_OPTIONS].map((st) => (
          <button
            key={st}
            className={`filter-pill ${filter === st ? "active" : ""}`}
            onClick={() => setFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="glass-card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Mijoz &amp; Aloqa</th>
                <th>Tanlangan xizmatlar</th>
                <th>Usta</th>
                <th>Sana va vaqt</th>
                <th>Summa</th>
                <th>Holat</th>
                <th>O'chirish</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      textAlign: "center",
                      padding: 44,
                      color: "var(--muted)",
                    }}
                  >
                    Tanlangan filtr bo'yicha bronlar topilmadi.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => {
                  const items = Array.isArray(b.items) ? b.items : [];
                  const statusClass =
                    b.status === "Bekor qilindi" ? "Bekor" : b.status;
                  return (
                    <tr key={b.id}>
                      <td className="mono-num" style={{ color: "var(--gold)" }}>
                        #{String(b.id).padStart(4, "0")}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {b.user?.name || "Noma'lum"}
                        </div>
                        <div
                          className="mono-num"
                          style={{ fontSize: 11.5, color: "var(--muted)" }}
                        >
                          {b.user?.phone || "—"}
                        </div>
                      </td>
                      <td>
                        {items.map((it, idx) => (
                          <span key={idx} className="service-chip">
                            {it.name}
                            {it.qty > 1 ? ` ×${it.qty}` : ""}
                          </span>
                        ))}
                      </td>
                      <td style={{ fontWeight: 600 }}>{b.barber}</td>
                      <td className="mono-num" style={{ fontSize: 12 }}>
                        <div>{b.date}</div>
                        <div style={{ color: "var(--muted)" }}>{b.time}</div>
                      </td>
                      <td
                        className="mono-num"
                        style={{ fontWeight: 700, color: "var(--gold-light)" }}
                      >
                        {formatSum(b.totalAmount)}
                      </td>
                      <td>
                        <select
                          className={`status-pill-select status-${statusClass}`}
                          value={b.status}
                          onChange={(e) => onStatusChange(b.id, e.target.value)}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button
                          className="btn-oxblood"
                          onClick={() => onDeleteBooking(b.id)}
                          title="Bronni o'chirish"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
