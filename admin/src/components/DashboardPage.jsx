import { useMemo, useState } from "react";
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
import {
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  Crown,
  Download,
  Receipt,
  Search,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";

const STATUS_OPTIONS = [
  "Kutilmoqda",
  "Tasdiqlandi",
  "Yakunlandi",
  "Bekor qilindi",
];

const formatSum = (n) => `${Number(n || 0).toLocaleString("ru-RU")} so'm`;

export default function DashboardPage({
  analytics,
  bookings,
  onStatusChange,
  onOpenBookings,
}) {
  const [search, setSearch] = useState("");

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

  const todayLabel = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString("uz-UZ", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }, []);

  const recentBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? bookings.filter(
          (b) =>
            b.user?.name?.toLowerCase().includes(q) ||
            b.user?.phone?.toLowerCase().includes(q) ||
            b.barber?.toLowerCase().includes(q)
        )
      : bookings;
    return list.slice(0, 6);
  }, [bookings, search]);

  const handleDownloadCsv = () => {
    const headers = [
      "ID",
      "Mijoz",
      "Telefon",
      "Telegram ID",
      "Xizmatlar",
      "Usta",
      "Sana",
      "Vaqt",
      "Summa (so'm)",
      "Holat",
    ];
    const rows = bookings.map((b) => {
      const servicesText = Array.isArray(b.items)
        ? b.items
            .map((i) => `${i.name}${i.qty > 1 ? ` x${i.qty}` : ""}`)
            .join(" | ")
        : "";
      return [
        b.id,
        b.user?.name || "Noma'lum",
        b.user?.phone || "",
        b.user?.telegramId || "",
        servicesText,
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
    a.download = `barber-co-atelier-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const kpiCards = [
    {
      label: "Bugungi tushum",
      value: formatSum(kpis.todayRevenue),
      trend: "Bugungi faol navbatlar",
      icon: Wallet,
      tint: "rgba(212, 175, 55, 0.14)",
      color: "#D4AF37",
    },
    {
      label: "Umumiy daromad",
      value: formatSum(kpis.totalRevenue),
      trend: "Jami sof tushum",
      icon: TrendingUp,
      tint: "rgba(52, 211, 153, 0.12)",
      color: "#34D399",
    },
    {
      label: "Jami bronlar",
      value: `${kpis.totalBookings} ta`,
      trend: "Barcha qaydlar",
      icon: CalendarCheck,
      tint: "rgba(92, 22, 29, 0.4)",
      color: "#ECD179",
    },
    {
      label: "O'rtacha chek",
      value: formatSum(kpis.avgCheck),
      trend: "1 ta tashrif qiymati",
      icon: Receipt,
      tint: "rgba(212, 175, 55, 0.12)",
      color: "#D4AF37",
    },
    {
      label: "Kutilayotgan bronlar",
      value: `${kpis.pendingCount} ta`,
      trend: "Concierge tasdiqi kutilmoqda",
      icon: Clock3,
      tint: "rgba(212, 175, 55, 0.14)",
      color: "#ECD179",
    },
    {
      label: "Tasdiqlangan",
      value: `${kpis.confirmedCount} ta`,
      trend: "Jarayondagi mijozlar",
      icon: Sparkles,
      tint: "rgba(92, 22, 29, 0.38)",
      color: "#D4AF37",
    },
    {
      label: "Yakunlangan",
      value: `${kpis.completedCount} ta`,
      trend: "Muvaffaqiyatli marosimlar",
      icon: CheckCircle2,
      tint: "rgba(52, 211, 153, 0.12)",
      color: "#34D399",
    },
    {
      label: "VIP Mijozlar soni",
      value: `${kpis.usersCount} nafar`,
      trend: "Klub reyestridagi a'zolar",
      icon: Crown,
      tint: "rgba(212, 175, 55, 0.14)",
      color: "#D4AF37",
    },
  ];

  return (
    <div>
      <div className="top-bar">
        <div>
          <h1 className="page-h1">
            Biznes <em>Ko'rsatkichlari</em>
          </h1>
          <p className="page-sub">
            Private Men's Club Command Center · Real vaqtdagi PostgreSQL tahlili
          </p>
        </div>

        <div className="top-actions">
          <div className="search-wrap">
            <Search size={14} />
            <input
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Bron yoki usta qidirish..."
            />
          </div>
          <div className="date-chip">
            <Calendar size={13} color="#D4AF37" />
            <span>{todayLabel}</span>
          </div>
          <button className="btn-gold-outline" onClick={handleDownloadCsv}>
            <Download size={14} />
            CSV Hisobot yuklash
          </button>
        </div>
      </div>

      {/* 8 Premium KPI Cards */}
      <div className="kpi-grid">
        {kpiCards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <div key={idx} className="glass-card interactive kpi-box">
              <div className="kpi-head">
                <span className="kpi-label">{c.label}</span>
                <div
                  className="kpi-icon-box"
                  style={{ background: c.tint, color: c.color }}
                >
                  <Icon size={16} strokeWidth={1.6} />
                </div>
              </div>
              <div>
                <div className="kpi-val">{c.value}</div>
                <div className="kpi-trend">{c.trend}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2 Luxury Charts (65% / 35%) */}
      <div className="charts-row">
        <div className="glass-card">
          <div className="card-header">
            <h2 className="card-title">So'nggi 7 kunlik daromad dinamikasi</h2>
            <span className="card-kicker">REVENUE CURVE · SO'M</span>
          </div>
          <div className="card-body" style={{ height: 310 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={dailyRevenue}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="atelierGoldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D4AF37" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(212, 175, 55, 0.08)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  stroke="#8E867A"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#8E867A"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) =>
                    v >= 1000 ? `${Math.round(v / 1000)}k` : v
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(14, 14, 17, 0.94)",
                    backdropFilter: "blur(16px)",
                    border: "1px solid rgba(212, 175, 55, 0.35)",
                    borderRadius: 12,
                    color: "#F3EFE6",
                    fontSize: 12.5,
                  }}
                  formatter={(value) => [formatSum(value), "Daromad"]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#D4AF37"
                  strokeWidth={2.4}
                  fill="url(#atelierGoldGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card">
          <div className="card-header">
            <h2 className="card-title">Top Xizmatlar</h2>
            <span className="card-kicker">OXBLOOD · GOLD</span>
          </div>
          <div className="card-body" style={{ height: 310 }}>
            {topServices.length === 0 ? (
              <div
                style={{
                  height: "100%",
                  display: "grid",
                  placeItems: "center",
                  color: "var(--muted)",
                  fontSize: 13,
                  textAlign: "center",
                }}
              >
                Hozircha bron qilingan xizmatlar yo'q.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topServices}
                  layout="vertical"
                  margin={{ top: 4, right: 18, left: 6, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="oxbloodToGold" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#5C161D" />
                      <stop offset="100%" stopColor="#D4AF37" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="rgba(212, 175, 55, 0.08)"
                    strokeDasharray="3 3"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    stroke="#8E867A"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={122}
                    stroke="#F3EFE6"
                    fontSize={11.5}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(14, 14, 17, 0.94)",
                      backdropFilter: "blur(16px)",
                      border: "1px solid rgba(212, 175, 55, 0.35)",
                      borderRadius: 12,
                      color: "#F3EFE6",
                      fontSize: 12.5,
                    }}
                    formatter={(value) => [`${value} marta`, "Band qilingan"]}
                  />
                  <Bar
                    dataKey="count"
                    fill="url(#oxbloodToGold)"
                    radius={[0, 8, 8, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Quick Recent Bookings */}
      <div className="glass-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Oxirgi tushgan bronlar</h2>
            <span className="card-kicker">HAR 5 SONIYADA AVTOMATIK YANGILANADI</span>
          </div>
          <button className="btn-subtle" onClick={onOpenBookings}>
            Concierge Desk →
          </button>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Mijoz</th>
                <th>Xizmatlar</th>
                <th>Usta</th>
                <th>Sana / Vaqt</th>
                <th>Summa</th>
                <th>Holat</th>
              </tr>
            </thead>
            <tbody>
              {recentBookings.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{ textAlign: "center", padding: 34, color: "var(--muted)" }}
                  >
                    Oxirgi bronlar topilmadi.
                  </td>
                </tr>
              ) : (
                recentBookings.map((b) => {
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
                        <div className="mono-num" style={{ fontSize: 11, color: "var(--muted)" }}>
                          {b.user?.phone || "—"}
                        </div>
                      </td>
                      <td>
                        {items.map((it, i) => (
                          <span key={i} className="service-chip">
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
                      <td className="mono-num" style={{ fontWeight: 700, color: "var(--gold-light)" }}>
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
