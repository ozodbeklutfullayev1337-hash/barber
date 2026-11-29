import { useState } from "react";
import { Crown, Search } from "lucide-react";

const formatSum = (n) => `${Number(n || 0).toLocaleString("ru-RU")} so'm`;

export default function CustomersPage({ users }) {
  const [query, setQuery] = useState("");

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      u.name?.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q) ||
      u.telegramId?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="top-bar">
        <div>
          <h1 className="page-h1">
            VIP <em>Registry</em>
          </h1>
          <p className="page-sub">
            Mijozlar bazasi, tashriflar soni va umumiy sarflangan summa
          </p>
        </div>

        <div className="search-wrap">
          <Search size={14} />
          <input
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ism, telefon yoki TG ID..."
          />
        </div>
      </div>

      <div className="glass-card">
        <div className="card-header">
          <h2 className="card-title">Ro'yxatdan o'tgan a'zolar ({filtered.length})</h2>
          <span className="card-kicker">
            <Crown size={12} style={{ verticalAlign: "-2px", marginRight: 6 }} />
            PRIVATE CLUB MEMBERS
          </span>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Mijoz ismi</th>
                <th>Telefon</th>
                <th>Telegram ID</th>
                <th>Tashriflar soni</th>
                <th>Umumiy xarajat</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: "center",
                      padding: 40,
                      color: "var(--muted)",
                    }}
                  >
                    Mijozlar topilmadi.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id}>
                    <td className="mono-num" style={{ color: "var(--gold)" }}>
                      #{String(u.id).padStart(4, "0")}
                    </td>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td className="mono-num" style={{ fontSize: 12.5 }}>
                      {u.phone || "—"}
                    </td>
                    <td>
                      <span className="service-chip mono-num" style={{ fontSize: 11 }}>
                        {u.telegramId}
                      </span>
                    </td>
                    <td className="mono-num">{u.bookingsCount} ta</td>
                    <td
                      className="mono-num"
                      style={{ color: "var(--emerald)", fontWeight: 700 }}
                    >
                      {formatSum(u.totalSpent)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
