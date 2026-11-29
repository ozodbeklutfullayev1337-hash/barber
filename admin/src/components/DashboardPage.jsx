import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download } from "lucide-react";

const formatSum = (n) => `${Number(n || 0).toLocaleString("ru-RU")} so'm`;

export default function DashboardPage({ analytics, bookings, users }) {
  const kpis = analytics?.kpis || {
    todayRevenue: 0,
    totalRevenue: 0,
    totalBookings: 0,
    avgCheck: 0,
    pendingCount: 0,
    confirmedCount: 0,
    completedCount: 0,
    usersCount: 0,
  };

  const dailyRevenue = analytics?.dailyRevenue || [];
  const topServices = analytics?.topServices || [];

  const handleDownloadCsv = () => {
    const headers = [
      "ID",
      "Mijoz",
      "Telefon",
      "Xizmatlar",
      "Usta",
      "Sana",
      "Vaqt",
      "Summa (so'm)",
      "Holat",
    ];
    const rows = bookings.map((b) => {
      const itemsText = Array.isArray(b.items)
        ? b.items
            .map((i) => `${i.name}${i.qty > 1 ? ` x${i.qty}` : ""}`)
            .join(" | ")
        : "";
      return [
        b.id,
        b.user?.name || "Noma'lum",
        b.user?.phone || "",
        itemsText,
        b.barber,
        b.date,
        b.time,
        b.totalAmount,
        b.status,
      ]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",");
    });

    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `barber-co-statistika-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const tiles = [
    { label: "Bugungi tushum", value: formatSum(kpis.todayRevenue), tone: "milk" },
    { label: "Umumiy daromad", value: formatSum(kpis.totalRevenue), tone: "oxblood" },
    { label: "Jami bronlar", value: `${kpis.totalBookings} ta`, tone: "ink" },
    { label: "O'rtacha chek", value: formatSum(kpis.avgCheck), tone: "milk" },
    { label: "Kutilmoqda", value: `${kpis.pendingCount} ta`, tone: "oxblood" },
    { label: "Tasdiqlandi", value: `${kpis.confirmedCount} ta`, tone: "ink" },
    { label: "Yakunlandi", value: `${kpis.completedCount} ta`, tone: "milk" },
    { label: "Mijozlar soni", value: `${kpis.usersCount} nafar`, tone: "oxblood" },
  ];

  return (
    <div className="container-max">
      <div className="page-header">
        <div>
          <h1 className="page-h1">
            Statistika <span className="serif-italic">va daromad</span>
          </h1>
          <p className="page-desc">
            Real vaqt rejimida PostgreSQL ma'lumotlari asosida biznes tahlili
          </p>
        </div>

        <button className="btn-ink" onClick={handleDownloadCsv}>
          <Download size={14} /> CSV Hisobot yuklash
        </button>
      </div>

      <div className="kpi-grid">
        {tiles.map((t, idx) => (
          <div key={idx} className={`kpi-tile ${t.tone}`}>
            <span className="kpi-label">{t.label}</span>
            <span
              className="kpi-value"
              style={
                t.tone === "ink" && idx === 5
                  ? { color: "var(--foam)" }
                  : undefined
              }
            >
              {t.value}
            </span>
          </div>
        ))}
      </div>

      <div className="charts-grid" style={{ marginBottom: 22 }}>
        <div className="sheet-card-ink">
          <div className="panel-head">
            <h2 className="panel-title">So'nggi 7 kunlik daromad</h2>
            <span className="mono" style={{ fontSize: 11, color: "var(--foam)" }}>
              SO'M
            </span>
          </div>
          <div className="panel-body" style={{ height: 290 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyRevenue}>
                <defs>
                  <linearGradient id="foamGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5CFFC4" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#5CFFC4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(244,239,228,0.1)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" stroke="#F4EFE4" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#F4EFE4"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#140A0B",
                    border: "1px solid #7A2A2F",
                    borderRadius: 12,
                    color: "#F4EFE4",
                    fontSize: 12,
                  }}
                  formatter={(v) => [formatSum(v), "Daromad"]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#5CFFC4"
                  strokeWidth={2.5}
                  fill="url(#foamGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="sheet-card-oxblood">
          <div className="panel-head">
            <h2 className="panel-title">Ommabop xizmatlar</h2>
            <span className="mono" style={{ fontSize: 11, color: "var(--foam)" }}>
              SONI
            </span>
          </div>
          <div className="panel-body" style={{ height: 290 }}>
            {topServices.length === 0 ? (
              <div style={{ height: "100%", display: "grid", placeItems: "center", opacity: 0.7 }}>
                Hozircha ma'lumot yo'q.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topServices} layout="vertical" margin={{ left: 6, right: 16 }}>
                  <CartesianGrid stroke="rgba(244,239,228,0.1)" strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} stroke="#F4EFE4" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" width={120} stroke="#F4EFE4" fontSize={11.5} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#140A0B",
                      border: "1px solid #7A2A2F",
                      borderRadius: 12,
                      color: "#F4EFE4",
                      fontSize: 12,
                    }}
                    formatter={(v) => [`${v} marta`, "Band qilingan"]}
                  />
                  <Bar dataKey="count" fill="#F4EFE4" radius={[0, 8, 8, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Mijozlar xulosasi */}
      <div className="sheet-card-milk">
        <div className="panel-head">
          <h2 className="panel-title">Mijozlar bazasi ({users.length})</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mijoz</th>
                <th>Telefon</th>
                <th>Telegram ID</th>
                <th>Bronlar soni</th>
                <th>Sarflagan summa</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: 30 }}>
                    Mijozlar yo'q.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 700 }}>{u.name}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{u.phone || "—"}</td>
                    <td className="mono" style={{ fontSize: 11.5 }}>{u.telegramId}</td>
                    <td className="mono">{u.bookingsCount} ta</td>
                    <td className="mono" style={{ fontWeight: 700 }}>{formatSum(u.totalSpent)}</td>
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
