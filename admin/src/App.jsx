import { useCallback, useEffect, useState } from "react";
import {
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Scissors,
  Settings,
  UserCheck,
  Users,
} from "lucide-react";
import DashboardPage from "./components/DashboardPage.jsx";
import BookingsPage from "./components/BookingsPage.jsx";
import ServicesPage from "./components/ServicesPage.jsx";
import BarbersPage from "./components/BarbersPage.jsx";
import CustomersPage from "./components/CustomersPage.jsx";
import SettingsPage from "./components/SettingsPage.jsx";

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [loggedOut, setLoggedOut] = useState(false);

  const [analytics, setAnalytics] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState(null);
  const [dbLive, setDbLive] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [
        analyticsRes,
        bookingsRes,
        servicesRes,
        categoriesRes,
        barbersRes,
        usersRes,
        settingsRes,
      ] = await Promise.all([
        fetch("/api/analytics"),
        fetch("/api/bookings"),
        fetch("/api/services"),
        fetch("/api/categories"),
        fetch("/api/barbers"),
        fetch("/api/users"),
        fetch("/api/settings"),
      ]);

      let okAny = false;
      if (analyticsRes.ok) {
        setAnalytics(await analyticsRes.json());
        okAny = true;
      }
      if (bookingsRes.ok) {
        const data = await bookingsRes.json();
        if (Array.isArray(data)) setBookings(data);
        okAny = true;
      }
      if (servicesRes.ok) {
        const data = await servicesRes.json();
        if (Array.isArray(data)) setServices(data);
      }
      if (categoriesRes.ok) {
        const data = await categoriesRes.json();
        if (Array.isArray(data)) setCategories(data);
      }
      if (barbersRes.ok) {
        const data = await barbersRes.json();
        if (Array.isArray(data)) setBarbers(data);
      }
      if (usersRes.ok) {
        const data = await usersRes.json();
        if (Array.isArray(data)) setUsers(data);
      }
      if (settingsRes.ok) setSettings(await settingsRes.json());
      setDbLive(okAny);
    } catch (err) {
      console.error("Atelier fetch error:", err);
      setDbLive(false);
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

  const activeBookingsCount = bookings.filter(
    (b) => b.status === "Kutilmoqda" || b.status === "Tasdiqlandi"
  ).length;

  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard & Analitika",
      icon: LayoutDashboard,
    },
    {
      id: "bookings",
      label: "Bronlar",
      icon: CalendarCheck,
      badge: activeBookingsCount,
    },
    {
      id: "services",
      label: "Xizmatlar (CRUD)",
      icon: Scissors,
    },
    {
      id: "barbers",
      label: "Ustalar (Barbers)",
      icon: UserCheck,
    },
    {
      id: "customers",
      label: "Mijozlar bazasi",
      icon: Users,
    },
    {
      id: "settings",
      label: "Sozlamalar",
      icon: Settings,
    },
  ];

  if (loggedOut) {
    return (
      <div
        className="atelier-shell"
        style={{ display: "grid", placeItems: "center", padding: 24 }}
      >
        <div
          className="glass-card"
          style={{
            maxWidth: 400,
            width: "100%",
            padding: 34,
            textAlign: "center",
          }}
        >
          <div
            className="monogram-box"
            style={{ margin: "0 auto 16px", width: 54, height: 54 }}
          >
            B&amp;CO
          </div>
          <div className="brand-name" style={{ fontSize: 26 }}>
            BARBER &amp; CO.
          </div>
          <div className="brand-sub" style={{ marginBottom: 18 }}>
            EXECUTIVE ATELIER · EST. 2016
          </div>
          <p style={{ color: "var(--muted)", fontSize: 13.5, marginBottom: 24 }}>
            Sessiya yopildi. Boshqaruv markaziga qaytish uchun tugmani bosing.
          </p>
          <button
            className="btn-gold-solid"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={() => setLoggedOut(false)}
          >
            Atelierga qaytish
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="atelier-shell">
      <aside className="sidebar">
        <div>
          <div className="sidebar-brand">
            <div className="monogram-box">B&amp;CO</div>
            <div>
              <div className="brand-name">BARBER &amp; CO.</div>
              <div className="brand-sub">EXECUTIVE ATELIER · EST. 2016</div>
            </div>
          </div>

          <nav className="nav-stack">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  className={`nav-link ${isActive ? "active" : ""}`}
                  onClick={() => setActivePage(item.id)}
                >
                  <span className="nav-left">
                    <Icon size={17} strokeWidth={1.5} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="gold-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="live-pill">
            <span className="pulse-dot" />
            <span>
              {dbLive
                ? "LIVE · POSTGRESQL CONNECTED"
                : "RECONNECTING · POSTGRESQL"}
            </span>
          </div>
          <button className="logout-btn" onClick={() => setLoggedOut(true)}>
            <LogOut size={15} strokeWidth={1.5} />
            <span>Chiqish</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        {activePage === "dashboard" && (
          <DashboardPage
            analytics={analytics}
            bookings={bookings}
            onStatusChange={handleStatusChange}
            onOpenBookings={() => setActivePage("bookings")}
          />
        )}
        {activePage === "bookings" && (
          <BookingsPage
            bookings={bookings}
            onStatusChange={handleStatusChange}
            onDeleteBooking={handleDeleteBooking}
            onRefresh={fetchAll}
          />
        )}
        {activePage === "services" && (
          <ServicesPage
            services={services}
            categories={categories}
            onReload={fetchAll}
          />
        )}
        {activePage === "barbers" && (
          <BarbersPage barbers={barbers} onReload={fetchAll} />
        )}
        {activePage === "customers" && <CustomersPage users={users} />}
        {activePage === "settings" && (
          <SettingsPage settings={settings} onSaved={fetchAll} />
        )}
      </main>
    </div>
  );
}
