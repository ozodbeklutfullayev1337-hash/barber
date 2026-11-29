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
      const okStatus = filter === "Barchasi" || b.status === filter;
      const okQuery =
        !q ||
        b.user?.name?.toLowerCase().includes(q) ||
        b.user?.phone?.toLowerCase().includes(q) ||
        b.barber?.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  }, [bookings, filter, query]);

  return (
    <div className="container-max">
      <div className="page-header">
        <div>
          <h1 className="page-h1">
            Bronlar <span className="serif-italic">ro'yxati</span>
          </h1>
          <p className="page-desc">
            Barcha buyurtmalar · Har 5 soniyada avtomatik yangilanadi
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div className="search-box">
            <Search size={14} />
            <input
              className="ed-input"
              style={{ paddingLeft: 36, width: 230, height: 40 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Mijoz, telefon, usta..."
            />
          </div>
          <button className="btn-ink" onClick={onRefresh}>
            <RefreshCw size={13} /> Yangilash
          </button>
        </div>
      </div>

      <div className="filter-row">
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

      <div className="sheet-card-milk">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Mijoz &amp; Telefon</th>
                <th>Xizmatlar</th>
                <th>Usta</th>
                <th>Sana / Vaqt</th>
                <th>Summa</th>
                <th>Holat</th>
                <th>O'chirish</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: 38 }}>
                    Ushbu filtr bo'yicha bronlar topilmadi.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => {
                  const items = Array.isArray(b.items) ? b.items : [];
                  const statusClass =
                    b.status === "Bekor qilindi" ? "Bekor" : b.status;
                  return (
                    <tr key={b.id}>
                      <td className="mono" style={{ fontWeight: 700 }}>
                        #{String(b.id).padStart(4, "0")}
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>
                          {b.user?.name || "Noma'lum"}
                        </div>
                        <div className="mono" style={{ fontSize: 11.5, opacity: 0.7 }}>
                          {b.user?.phone || "—"}
                        </div>
                      </td>
                      <td>
                        {items.map((it, idx) => (
                          <span key={idx} className="item-tag">
                            {it.name}
                            {it.qty > 1 ? ` ×${it.qty}` : ""}
                          </span>
                        ))}
                      </td>
                      <td style={{ fontWeight: 600 }}>{b.barber}</td>
                      <td className="mono" style={{ fontSize: 12 }}>
                        <div>{b.date}</div>
                        <div style={{ opacity: 0.65 }}>{b.time}</div>
                      </td>
                      <td className="mono" style={{ fontWeight: 700 }}>
                        {formatSum(b.totalAmount)}
                      </td>
                      <td>
                        <select
                          className={`status-select status-${statusClass}`}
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
                          className="btn-danger-oxblood"
                          onClick={() => onDeleteBooking(b.id)}
                          title="O'chirish"
                        >
                          <Trash2 size={13} />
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
