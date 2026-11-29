import { useCallback, useEffect, useState } from "react";
import { BarChart3, CalendarCheck, Scissors, UserCheck } from "lucide-react";
import BookingsPage from "./components/BookingsPage.jsx";
import ServicesPage from "./components/ServicesPage.jsx";
import BarbersPage from "./components/BarbersPage.jsx";
import DashboardPage from "./components/DashboardPage.jsx";

export default function App() {
  const [tab, setTab] = useState("bookings");
  const [analytics, setAnalytics] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [users, setUsers] = useState([]);
  const [live, setLive] = useState(true);

  const fetchAll = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    fetchAll();
    const timer = setInterval(fetchAll, 5000);
    return () => clearInterval(timer);
  }, [fetchAll]);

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
