import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  CalendarCheck,
  Scissors,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import BookingsPage from "./components/BookingsPage.jsx";
import ServicesPage from "./components/ServicesPage.jsx";
import BarbersPage from "./components/BarbersPage.jsx";
import DashboardPage from "./components/DashboardPage.jsx";

const ADMIN_ID = String(import.meta.env.VITE_ADMIN_ID || "6515742580").trim();

export default function App() {
  const tg = typeof window !== "undefined" ? window.Telegram?.WebApp : null;
  const tgUserId = tg?.initDataUnsafe?.user?.id;
  const isAdmin = Boolean(tgUserId) && String(tgUserId) === ADMIN_ID;

  const [tab, setTab] = useState("bookings");
  const [analytics, setAnalytics] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [users, setUsers] = useState([]);
  const [live, setLive] = useState(true);

  const goToMiniApp = useCallback(() => {
    try {
      tg?.HapticFeedback?.impactOccurred?.("light");
    } catch {}
    window.location.assign("/");
  }, [tg]);

  useEffect(() => {
    if (!tg) return;
    tg.ready();
    tg.expand();
    const backBtn = tg.BackButton;
    if (backBtn) {
      backBtn.show();
      backBtn.onClick(goToMiniApp);
      return () => {
        backBtn.offClick(goToMiniApp);
        backBtn.hide();
      };
    }
  }, [tg, goToMiniApp]);

  const fetchAll = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [aRes, bRes, sRes, cRes, brRes, uRes] = await Promise.all([
        fetch("/api/analytics"),
        fetch("/api/bookings"),
        fetch("/api/services"),
        fetch("/api/categories"),
        fetch("/api/barbers"),
        fetch("/api/users"),
      ]);

      let ok = false;
      if (aRes.ok) {
        setAnalytics(await aRes.json());
        ok = true;
      }
      if (bRes.ok) {
        const d = await bRes.json();
        if (Array.isArray(d)) setBookings(d);
        ok = true;
      }
      if (sRes.ok) {
        const d = await sRes.json();
        if (Array.isArray(d)) setServices(d);
      }
      if (cRes.ok) {
        const d = await cRes.json();
        if (Array.isArray(d)) setCategories(d);
      }
      if (brRes.ok) {
        const d = await brRes.json();
        if (Array.isArray(d)) setBarbers(d);
      }
      if (uRes.ok) {
        const d = await uRes.json();
        if (Array.isArray(d)) setUsers(d);
      }
      setLive(ok);
    } catch {
      setLive(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    fetchAll();
    const timer = setInterval(fetchAll, 5000);
    return () => clearInterval(timer);
  }, [fetchAll, isAdmin]);

  if (!isAdmin) {
    return (
      <div
        className="admin-shell"
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          background: "var(--milk)",
        }}
      >
        <div
          className="sheet-card-oxblood"
          style={{ maxWidth: 420, width: "100%", padding: 28, textAlign: "center" }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              background: "var(--ink)",
              color: "var(--foam)",
              display: "grid",
              placeItems: "center",
              margin: "0 auto 14px",
            }}
          >
            <ShieldAlert size={24} />
          </div>
          <div className="mono" style={{ fontSize: 10.5, opacity: 0.78, marginBottom: 6 }}>
            403 · KIRISH CHEKLANGAN
          </div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 28,
              margin: "0 0 10px",
            }}
          >
            Ruxsat yo'q
          </h1>
          <p style={{ fontSize: 13.5, lineHeight: 1.55, opacity: 0.85, margin: "0 0 22px" }}>
            Ushbu bo'lim faqat administrator Telegram akkaunti orqali kirilganda
            ochiladi.
          </p>
          <button
            type="button"
            className="btn-foam"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={() => window.location.assign("/")}
          >
            Foydalanuvchi sahifasiga qaytish
          </button>
        </div>
      </div>
    );
  }

  const handleStatusChange = async (id, status) => {
    const res = await fetch(`/api/bookings/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) await fetchAll();
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm(`Bron #${id} ni o'chirmoqchimisiz?`)) return;
    const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    if (res.ok) await fetchAll();
  };

  const navTabs = [
    {
      id: "bookings",
      label: `Bronlar (${bookings.length})`,
      icon: CalendarCheck,
    },
    {
      id: "services",
      label: "Xizmatlar",
      icon: Scissors,
    },
    {
      id: "barbers",
      label: "Ustalar",
      icon: UserCheck,
    },
    {
      id: "stats",
      label: "Statistika",
      icon: BarChart3,
    },
  ];

  return (
    <div className="admin-shell">
      <header className="editorial-topbar">
        <div className="brand-block">
          <button
            type="button"
            className="back-miniapp-btn"
            onClick={goToMiniApp}
          >
            <ArrowLeft size={14} />
            <span>Mini App'ga qaytish</span>
          </button>
          <span className="brand-stamp">B&amp;CO</span>
          <div>
            <div className="brand-title">BARBER &amp; CO.</div>
            <div className="brand-sub">Editorial Admin</div>
          </div>
        </div>

        <nav className="nav-tabs">
          {navTabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-tab ${tab === item.id ? "active" : ""}`}
                onClick={() => setTab(item.id)}
              >
                <Icon size={14} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="live-indicator">
          <span className="live-dot" />
          <span>{live ? "LIVE · POSTGRESQL" : "RECONNECTING"}</span>
        </div>
      </header>

      <main className="admin-main">
        {tab === "bookings" && (
          <BookingsPage
            bookings={bookings}
            onStatusChange={handleStatusChange}
            onDeleteBooking={handleDeleteBooking}
            onRefresh={fetchAll}
          />
        )}
        {tab === "services" && (
          <ServicesPage
            services={services}
            categories={categories}
            onReload={fetchAll}
          />
        )}
        {tab === "barbers" && (
          <BarbersPage barbers={barbers} onReload={fetchAll} />
        )}
        {tab === "stats" && (
          <DashboardPage
            analytics={analytics}
            bookings={bookings}
            users={users}
          />
        )}
      </main>
    </div>
  );
}
