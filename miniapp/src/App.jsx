import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Heart,
  Home,
  LayoutGrid,
  Minus,
  Plus,
  RotateCcw,
  Shield,
  ShoppingBag,
  Trash2,
  User,
  X,
} from "lucide-react";

const TIME_SLOTS = [
  "10:00",
  "11:00",
  "12:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
];

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80";

const formatSum = (n) => `${Number(n || 0).toLocaleString("ru-RU")} so'm`;

function parseDurationMinutes(str) {
  if (!str) return 0;
  const text = String(str).toLowerCase();
  const hourMatch = text.match(/(\d+)\s*soat/);
  const minMatch = text.match(/(\d+)\s*(daqiqa|daq|min)/);
  if (hourMatch || minMatch) {
    return (hourMatch ? Number(hourMatch[1]) * 60 : 0) + (minMatch ? Number(minMatch[1]) : 0);
  }
  const numMatch = text.match(/\d+/);
  return numMatch ? Number(numMatch[0]) : 0;
}

function getUpcomingDays() {
  const days = [];
  const weekDays = ["Yak", "Dush", "Sesh", "Chor", "Pay", "Jum", "Shan"];
  const months = [
    "Yan",
    "Fev",
    "Mar",
    "Apr",
    "May",
    "Iyn",
    "Iyl",
    "Avg",
    "Sen",
    "Okt",
    "Noy",
    "Dek",
  ];
  for (let i = 0; i < 6; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().split("T")[0];
    const label =
      i === 0
        ? "Bugun"
        : i === 1
        ? "Ertaga"
        : `${d.getDate()} ${months[d.getMonth()]} · ${weekDays[d.getDay()]}`;
    days.push({ value: iso, label });
  }
  return days;
}

function DuotoneImage({ src, alt, tone = "milk", className = "" }) {
  const [failed, setFailed] = useState(!src);

  return (
    <div
      className={`duotone-frame duotone-${tone} ${
        failed ? "is-fallback" : ""
      } ${className}`}
    >
      {src && !failed && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

const ADMIN_ID = String(import.meta.env.VITE_ADMIN_ID || "6515742580").trim();

export default function App() {
  const tg = typeof window !== "undefined" ? window.Telegram?.WebApp : null;
  const tgUser = tg?.initDataUnsafe?.user;
  const isAdmin = Boolean(tgUser?.id) && String(tgUser.id) === ADMIN_ID;

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.location.pathname.startsWith("/admin") &&
      !isAdmin
    ) {
      window.location.replace("/");
    }
  }, [isAdmin]);

  const hapticLight = () => {
    try {
      tg?.HapticFeedback?.impactOccurred("light");
    } catch {}
  };

  const hapticSuccess = () => {
    try {
      tg?.HapticFeedback?.notificationOccurred("success");
    } catch {}
  };

  const clientTelegramId = useMemo(() => {
    if (tgUser?.id) return String(tgUser.id);
    let localId = localStorage.getItem("barber_guest_id");
    if (!localId) {
      localId = `web_${Math.floor(100000 + Math.random() * 900000)}`;
      localStorage.setItem("barber_guest_id", localId);
    }
    return localId;
  }, [tgUser]);

  const defaultName = useMemo(() => {
    if (tgUser?.first_name) {
      return [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ");
    }
    return localStorage.getItem("barber_user_name") || "";
  }, [tgUser]);

  const [services, setServices] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("Barchasi");

  const [selectedServices, setSelectedServices] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("asosiy");
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("barber_favorites") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [selectedBarber, setSelectedBarber] = useState("");
  const [includeTowel, setIncludeTowel] = useState(false);

  const days = useMemo(() => getUpcomingDays(), []);
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState(
    () => localStorage.getItem("barber_user_phone") || "+998 "
  );
  const [date, setDate] = useState(days[0].value);
  const [time, setTime] = useState("15:00");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedTicket, setConfirmedTicket] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (tg) {
      tg.ready();
      tg.expand();
      try {
        tg.setHeaderColor("#F4EFE4");
        tg.setBackgroundColor("#140A0B");
      } catch {}
    }
  }, [tg]);

  const loadBookings = () => {
    fetch(`/api/bookings?telegramId=${encodeURIComponent(clientTelegramId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setBookings(data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetch("/api/services")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setServices(data);
      })
      .finally(() => setLoadingServices(false));

    fetch("/api/categories")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDbCategories(data.map((c) => c.name).filter(Boolean));
        }
      })
      .catch(() => {});

    fetch("/api/barbers")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setBarbers(data);
          setSelectedBarber(data[0].name);
        }
      });

    loadBookings();
  }, [clientTelegramId]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const categories = useMemo(() => {
    const merged = [
      "Barchasi",
      "Soch",
      "Soqol",
      "Kombo",
      ...dbCategories,
      ...services.map((s) => s.category).filter(Boolean),
    ];
    return Array.from(new Set(merged));
  }, [services, dbCategories]);

  const filteredServices = useMemo(() => {
    if (selectedCategory === "Barchasi") return services;
    return services.filter((s) => s.category === selectedCategory);
  }, [services, selectedCategory]);

  const addToCart = (service) => {
    hapticLight();
    setSelectedServices((prev) => {
      const exists = prev.find((item) => item.id === service.id);
      if (exists) {
        return prev.map((item) =>
          item.id === service.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...service, qty: 1 }];
    });
    showToast(`${service.name} savatchaga qo'shildi`);
  };

  const changeQty = (id, delta) => {
    hapticLight();
    setSelectedServices((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (id) => {
    hapticLight();
    setSelectedServices((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleFavorite = (service) => {
    hapticLight();
    setFavorites((prev) => {
      const exists = prev.includes(service.id);
      const next = exists
        ? prev.filter((id) => id !== service.id)
        : [...prev, service.id];
      localStorage.setItem("barber_favorites", JSON.stringify(next));
      showToast(
        exists
          ? `${service.name} sevimlilardan olindi`
          : `${service.name} sevimlilarga saqlandi`
      );
      return next;
    });
  };

  const favoriteServices = useMemo(
    () => services.filter((s) => favorites.includes(s.id)),
    [services, favorites]
  );

  const totalCount = selectedServices.reduce((s, i) => s + i.qty, 0);
  const totalMinutes =
    selectedServices.reduce(
      (m, i) => m + parseDurationMinutes(i.duration) * i.qty,
      0
    ) + (selectedServices.length > 0 && includeTowel ? 10 : 0);
  const servicesSum = selectedServices.reduce(
    (s, i) => s + Number(i.newPrice) * i.qty,
    0
  );
  const totalAmount =
    servicesSum + (selectedServices.length > 0 && includeTowel ? 25000 : 0);

  const scrollTo = (id, nextNav) => {
    hapticLight();
    if (id === "profil") {
      setActiveNav("profil");
      loadBookings();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (activeNav === "profil") {
      setActiveNav(nextNav || (id === "xizmatlar" ? "menyu" : "asosiy"));
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 45);
      return;
    }
    if (nextNav) setActiveNav(nextNav);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    hapticLight();

    if (selectedServices.length === 0) {
      showToast("Avval kamida bitta xizmat tanlang");
      scrollTo("xizmatlar");
      return;
    }
    if (!selectedBarber) {
      showToast("Ustani tanlang");
      scrollTo("ustalar");
      return;
    }
    if (!name.trim() || phone.replace(/\D/g, "").length < 9) {
      showToast("Ism va telefon (+998) ni kiriting");
      return;
    }

    setSubmitting(true);
    localStorage.setItem("barber_user_name", name.trim());
    localStorage.setItem("barber_user_phone", phone.trim());

    const itemsPayload = selectedServices.map((s) => ({
      id: s.id,
      name: s.name,
      newPrice: s.newPrice,
      qty: s.qty,
    }));

    if (includeTowel) {
      itemsPayload.push({
        id: "towel-compress",
        name: "Issiq sochiq va yuz kompressi",
        newPrice: 25000,
        qty: 1,
      });
    }

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telegramId: clientTelegramId,
          name: name.trim(),
          phone: phone.trim(),
          items: itemsPayload,
          totalAmount,
          barber: selectedBarber,
          date,
          time,
        }),
      });

      if (!res.ok) throw new Error("Server error");

      const created = await res.json();
      hapticSuccess();
      setConfirmedTicket(created);
      setSelectedServices([]);
      setIncludeTowel(false);
      loadBookings();
      showToast("Bron muvaffaqiyatli yaratildi");
    } catch {
      showToast("Bron yuborishda xatolik yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRepeatBooking = (b) => {
    hapticLight();
    const items = Array.isArray(b.items) ? b.items : [];
    const matched = [];
    let towel = false;
    for (const it of items) {
      if (it.id === "towel-compress") {
        towel = true;
      } else {
        const svc = services.find((s) => s.id === it.id || s.name === it.name);
        if (svc) matched.push({ ...svc, qty: it.qty || 1 });
      }
    }
    if (matched.length > 0) {
      setSelectedServices(matched);
      setIncludeTowel(towel);
      if (b.barber) setSelectedBarber(b.barber);
      setConfirmedTicket(null);
      scrollTo("bron");
      showToast("Buyurtma shaklga yuklandi");
    }
  };

  return (
    <div className="editorial-app">
      {toast && <div className="toast-bar">{toast}</div>}

      {/* Top Sticky Bar */}
      <header className="top-strip">
        <span className="wordmark">BARBER &amp; CO.</span>
        <nav className="nav-pills">
          <button
            className="nav-pill-btn"
            onClick={() => scrollTo("xizmatlar", "menyu")}
          >
            Menyu
          </button>
          <button
            className={`nav-pill-btn ${totalCount > 0 ? "has-items" : ""}`}
            onClick={() => {
              hapticLight();
              setCartOpen(true);
            }}
          >
            Savatcha ({totalCount})
          </button>
          <button
            className="nav-pill-btn"
            onClick={() => scrollTo("bron", "menyu")}
          >
            Bron
          </button>
          <button
            className={`nav-pill-btn ${
              activeNav === "profil" ? "has-items" : ""
            }`}
            onClick={() => {
              setCartOpen(false);
              setFavoritesOpen(false);
              scrollTo("profil", "profil");
            }}
          >
            Profil
          </button>
        </nav>
      </header>

      {activeNav !== "profil" && (
        <>
          {/* SHEET 1: HERO (MILK) */}
          <section id="asosiy" className="sheet sheet-milk hero-sheet">
        <div className="hero-top-row">
          <div>
            <span className="kicker">TOSHKENT · EST. 2016</span>
            <h1 className="hero-headline">
              Qaychi va{" "}
              <span className="serif-italic">45 daqiqa sukunat.</span>
            </h1>
          </div>

          <div className="stamp-wrap" aria-hidden="true">
            <svg className="stamp-ring" viewBox="0 0 100 100">
              <defs>
                <path
                  id="stampPath"
                  d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                />
              </defs>
              <text
                fill="#4A1418"
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="2.2"
              >
                <textPath href="#stampPath">
                  BARBER &amp; CO. • ATELIER •
                </textPath>
              </text>
            </svg>
            <span className="stamp-center">B&amp;CO</span>
          </div>
        </div>

        <p className="hero-sub">
          Ortiqcha shovqinsiz klassik erkaklar sartaroshxonasi. Toza chiziqlar,
          ustara va issiq sochiq marosimi.
        </p>

        <DuotoneImage
          src={HERO_IMAGE}
          alt="BARBER & CO. Atelier"
          tone="milk"
          className="hero-photo"
        />
      </section>

      {/* SHEET 2: XIZMATLAR (OXBLOOD) */}
      <section id="xizmatlar" className="sheet sheet-rounded sheet-oxblood">
        <span className="kicker">01 · MENYU</span>
        <h2 className="section-title">
          Xizmatlar <span className="serif-italic">ro'yxati</span>
        </h2>

        <div className="cat-row">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`cat-chip ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => {
                hapticLight();
                setSelectedCategory(cat);
                document
                  .getElementById("xizmatlar-list")
                  ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div id="xizmatlar-list" className="oxblood-stitch-box">
          {loadingServices ? (
            <div className="mono" style={{ fontSize: 12, opacity: 0.7 }}>
              Yuklanmoqda...
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="mono" style={{ fontSize: 12, opacity: 0.75, padding: "10px 0" }}>
              Ushbu kategoriyada xizmatlar hozircha yo'q.
            </div>
          ) : (
            <div className="service-list">
              {filteredServices.map((service) => {
                const picked = selectedServices.find(
                  (s) => s.id === service.id
                );
                return (
                  <div key={service.id} className="service-row">
                    <div className="service-top">
                      <DuotoneImage
                        src={service.imageUrl}
                        alt={service.name}
                        tone="oxblood"
                        className="service-thumb"
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="service-leader-line">
                          <span className="service-name">{service.name}</span>
                          <span className="dotted-leader" />
                          <span className="service-price">
                            {formatSum(service.newPrice)}
                          </span>
                        </div>
                        <div className="service-meta-row">
                          <span className="service-duration">
                            {service.duration}
                            {service.oldPrice
                              ? ` · eski: ${formatSum(service.oldPrice)}`
                              : ""}
                          </span>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <button
                              type="button"
                              className={`fav-icon-btn ${
                                favorites.includes(service.id) ? "active" : ""
                              }`}
                              onClick={() => toggleFavorite(service)}
                              aria-label="Sevimliga qo'shish"
                            >
                              <Heart
                                size={13}
                                fill={
                                  favorites.includes(service.id)
                                    ? "currentColor"
                                    : "none"
                                }
                              />
                            </button>
                            {picked ? (
                              <div className="qty-inline">
                                <button
                                  type="button"
                                  className="qty-mini"
                                  onClick={() => changeQty(service.id, -1)}
                                  aria-label="Kamaytirish"
                                >
                                  <Minus size={12} />
                                </button>
                                <span
                                  className="mono"
                                  style={{
                                    fontSize: 11.5,
                                    color: "var(--foam)",
                                    fontWeight: 700,
                                  }}
                                >
                                  ×{picked.qty}
                                </span>
                                <button
                                  type="button"
                                  className="qty-mini"
                                  onClick={() => changeQty(service.id, 1)}
                                  aria-label="Ko'paytirish"
                                >
                                  <Plus size={12} />
                                </button>
                                <button
                                  type="button"
                                  className="qty-mini"
                                  onClick={() => removeFromCart(service.id)}
                                  aria-label="O'chirish"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="select-btn"
                                onClick={() => addToCart(service)}
                              >
                                <Plus size={12} /> Savatchaga
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    {service.description && (
                      <p className="service-desc">{service.description}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {totalCount > 0 && (
          <div className="inline-cart-banner">
            <div className="cart-dock-top">
              <div>
                <div className="mono" style={{ fontSize: 10.5, opacity: 0.72 }}>
                  SAVATCHA · {totalCount} TA XIZMAT · {totalMinutes} DAQIQA
                </div>
                <div className="mono" style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                  {formatSum(totalAmount)}
                </div>
              </div>
            </div>
            <div className="cart-dock-actions">
              <button
                type="button"
                className="cart-dock-secondary"
                onClick={() => {
                  hapticLight();
                  setCartOpen(true);
                }}
              >
                <ShoppingBag size={12} /> Savatchaga o'tish
              </button>
              <button
                type="button"
                className="cart-dock-cta"
                onClick={() => scrollTo("bron")}
              >
                Bron qilish <ArrowRight size={13} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* SHEET 3: USTALAR (INK) */}
      <section id="ustalar" className="sheet sheet-rounded sheet-ink">
        <span className="kicker">02 · JAMOA</span>
        <h2 className="section-title">
          Bizning <span className="serif-italic">ustalar</span>
        </h2>

        <div className="barber-grid">
          {barbers.map((b) => {
            const isSelected = selectedBarber === b.name;
            return (
              <div
                key={b.id || b.name}
                className={`barber-card ${isSelected ? "selected" : ""}`}
                onClick={() => {
                  hapticLight();
                  setSelectedBarber(b.name);
                }}
              >
                <div>
                  <DuotoneImage
                    src={b.imageUrl}
                    alt={b.name}
                    tone="ink"
                    className="barber-photo"
                  />
                  <div style={{ marginTop: 10 }}>
                    <span className="barber-exp">
                      {b.experience || "5 yil tajriba"}
                    </span>
                    <h3 className="barber-name">{b.name}</h3>
                    <div className="barber-spec">{b.specialty}</div>
                    {b.quote && <p className="barber-quote">“{b.quote}”</p>}
                  </div>
                </div>
                <div className="barber-pick-pill">
                  {isSelected ? "Tanlandi ✓" : "Tanlash →"}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SHEET 4: BRON QILISH (MILK) */}
      <section id="bron" className="sheet sheet-rounded sheet-milk">
        <span className="kicker">03 · YOZILISH</span>
        <h2 className="section-title">
          Vaqtni <span className="serif-italic">band qilish</span>
        </h2>

        {confirmedTicket ? (
          <div className="ticket-box" style={{ marginTop: 16 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                CHIPTA #{String(confirmedTicket.id).padStart(4, "0")}
              </span>
              <span className="foam-badge">QABUL QILINDI</span>
            </div>

            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 22,
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              Usta {confirmedTicket.barber}
            </div>
            <div className="mono" style={{ fontSize: 12, opacity: 0.72 }}>
              {confirmedTicket.date} · {confirmedTicket.time}
            </div>

            <div
              style={{
                borderTop: "1px dashed rgba(20,10,11,0.22)",
                borderBottom: "1px dashed rgba(20,10,11,0.22)",
                margin: "14px 0",
                padding: "10px 0",
                fontSize: 13.5,
              }}
            >
              {Array.isArray(confirmedTicket.items) &&
                confirmedTicket.items.map((it, idx) => (
                  <div key={idx} style={{ marginBottom: 4 }}>
                    • {it.name} {it.qty > 1 ? `×${it.qty}` : ""}
                  </div>
                ))}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <span className="mono" style={{ fontSize: 11 }}>
                JAMI SUMMA
              </span>
              <span className="mono" style={{ fontSize: 16, fontWeight: 700 }}>
                {formatSum(confirmedTicket.totalAmount)}
              </span>
            </div>

            <button
              type="button"
              className="submit-editorial-btn"
              onClick={() => {
                hapticLight();
                setConfirmedTicket(null);
              }}
            >
              Yana bron qilish
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitBooking}>
            <div className="summary-panel">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <span className="mono" style={{ fontSize: 11, opacity: 0.75 }}>
                  TANLANGAN XIZMATLAR ({totalCount})
                </span>
                <span className="mono" style={{ fontSize: 11, fontWeight: 700 }}>
                  USTA: {selectedBarber || "—"}
                </span>
              </div>

              {selectedServices.length === 0 ? (
                <div style={{ fontSize: 13.5, opacity: 0.7 }}>
                  Hali xizmat tanlanmadi. Yuqoridagi ro'yxatdan{" "}
                  <button
                    type="button"
                    onClick={() => scrollTo("xizmatlar")}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "var(--oxblood)",
                      fontWeight: 700,
                      textDecoration: "underline",
                      cursor: "pointer",
                    }}
                  >
                    xizmat tanlang
                  </button>
                  .
                </div>
              ) : (
                <>
                  {selectedServices.map((s) => (
                    <div
                      key={s.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        fontSize: 13.5,
                        marginBottom: 8,
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600 }}>{s.name}</div>
                        <div className="mono" style={{ fontSize: 10.5, opacity: 0.65 }}>
                          {s.duration} · {formatSum(s.newPrice)}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <button
                          type="button"
                          className="mini-qty-milk"
                          onClick={() => changeQty(s.id, -1)}
                        >
                          <Minus size={11} />
                        </button>
                        <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                          {s.qty}
                        </span>
                        <button
                          type="button"
                          className="mini-qty-milk"
                          onClick={() => changeQty(s.id, 1)}
                        >
                          <Plus size={11} />
                        </button>
                        <button
                          type="button"
                          className="mini-qty-milk"
                          onClick={() => removeFromCart(s.id)}
                          aria-label="O'chirish"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                      <span className="mono" style={{ fontWeight: 700, minWidth: 90, textAlign: "right" }}>
                        {formatSum(s.newPrice * s.qty)}
                      </span>
                    </div>
                  ))}
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginTop: 10,
                      paddingTop: 10,
                      borderTop: "1px dashed rgba(20,10,11,0.18)",
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    <span>Issiq sochiq va yuz kompressi (+25 000 so'm)</span>
                    <input
                      type="checkbox"
                      checked={includeTowel}
                      onChange={(e) => {
                        hapticLight();
                        setIncludeTowel(e.target.checked);
                      }}
                    />
                  </label>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 10,
                      paddingTop: 10,
                      borderTop: "1px solid rgba(20,10,11,0.16)",
                      fontWeight: 700,
                    }}
                  >
                    <div>
                      <span className="mono" style={{ fontSize: 11 }}>
                        JAMI ({totalCount} ta)
                      </span>
                      <div className="mono" style={{ fontSize: 10.5, opacity: 0.7 }}>
                        Umumiy vaqt: {totalMinutes} daqiqa
                      </div>
                    </div>
                    <span className="mono" style={{ fontSize: 16 }}>
                      {formatSum(totalAmount)}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="field-block">
              <label className="field-label">Ismingiz</label>
              <input
                className="milk-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ismingizni yozing"
                required
              />
            </div>

            <div className="field-block">
              <label className="field-label">Telefon raqamingiz</label>
              <input
                className="milk-input"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                required
              />
            </div>

            <div className="field-block">
              <label className="field-label">Sana</label>
              <div className="slot-wrap">
                {days.map((d) => (
                  <button
                    type="button"
                    key={d.value}
                    className={`slot-btn ${date === d.value ? "active" : ""}`}
                    onClick={() => {
                      hapticLight();
                      setDate(d.value);
                    }}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-block">
              <label className="field-label">Bo'sh vaqtlar</label>
              <div className="slot-wrap">
                {TIME_SLOTS.map((t) => (
                  <button
                    type="button"
                    key={t}
                    className={`slot-btn ${time === t ? "active" : ""}`}
                    onClick={() => {
                      hapticLight();
                      setTime(t);
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="submit-editorial-btn"
              disabled={submitting}
            >
              {submitting ? "Yuborilmoqda..." : "Bronni tasdiqlash"}
              <ArrowRight size={17} />
            </button>
          </form>
        )}
      </section>
        </>
      )}

      {/* DEDICATED PROFIL VIEW (FAQAT PROFIL BO'LIMIDA) */}
      {activeNav === "profil" && (
        <section
          id="profil"
          className="sheet sheet-oxblood-deep"
          style={{ minHeight: "calc(100dvh - 52px)", paddingBottom: 42 }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              gap: 10,
              marginBottom: 18,
              flexWrap: "wrap",
            }}
          >
            <div>
              <span className="kicker">04 · PROFIL</span>
              <h2 className="section-title" style={{ marginBottom: 4 }}>
                Mening <span className="serif-italic">bronlarim</span>
              </h2>
              <div className="mono" style={{ fontSize: 10.5, opacity: 0.72 }}>
                {name || "Mehmon"} · ID {clientTelegramId}
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className="select-btn"
                onClick={() => scrollTo("asosiy", "asosiy")}
              >
                ← Asosiy
              </button>
              <button
                type="button"
                className="select-btn"
                onClick={() => {
                  hapticLight();
                  loadBookings();
                }}
              >
                Yangilash
              </button>
            </div>
          </div>

        {bookings.length === 0 ? (
          <div className="history-card" style={{ opacity: 0.78, fontSize: 13.5 }}>
            Hozircha bronlar tarixi mavjud emas.
          </div>
        ) : (
          bookings.map((b) => {
            const isCancelled = b.status === "Bekor qilindi";
            return (
              <div key={b.id} className="history-card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <span className="mono" style={{ fontSize: 11.5 }}>
                    #{String(b.id).padStart(4, "0")} · {b.barber}
                  </span>
                  <span
                    className={`status-tag ${isCancelled ? "muted" : "foam"}`}
                  >
                    {b.status}
                  </span>
                </div>
                <div
                  className="mono"
                  style={{ fontSize: 11, opacity: 0.75, marginBottom: 8 }}
                >
                  {b.date} · {b.time}
                </div>
                <div style={{ fontSize: 13.5, marginBottom: 10 }}>
                  {Array.isArray(b.items) &&
                    b.items.map((it, idx) => (
                      <div key={idx}>
                        • {it.name} {it.qty > 1 ? `×${it.qty}` : ""}
                      </div>
                    ))}
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingTop: 10,
                    borderTop: "1px dashed var(--oxblood-stitch)",
                  }}
                >
                  <span className="mono" style={{ fontSize: 12.5, fontWeight: 700 }}>
                    {formatSum(b.totalAmount)}
                  </span>
                  <button
                    type="button"
                    className="select-btn"
                    onClick={() => handleRepeatBooking(b)}
                  >
                    <RotateCcw size={12} /> Takrorlash
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>
      )}
      {totalCount > 0 && !cartOpen && !favoritesOpen && (
        <div className="cart-dock">
          <div className="cart-dock-meta">
            <span className="cart-dock-sub">
              {totalCount} ta · {totalMinutes} daq
            </span>
            <span className="cart-dock-total">{formatSum(totalAmount)}</span>
          </div>
          <div className="cart-dock-actions">
            <button
              type="button"
              className="cart-dock-secondary"
              onClick={() => {
                hapticLight();
                setActiveNav("savat");
                setCartOpen(true);
              }}
            >
              Savatcha
            </button>
            <button
              type="button"
              className="cart-dock-cta"
              onClick={() => scrollTo("bron")}
            >
              Bron qilish <ArrowRight size={12} />
            </button>
          </div>
        </div>
      )}

      {/* FLOATING PILL BOTTOM NAVIGATION DOCK */}
      <nav
        className="bottom-pill-dock"
        aria-label="Pastki navigatsiya"
        style={{
          gridTemplateColumns: isAdmin ? "repeat(6, 1fr)" : "repeat(5, 1fr)",
        }}
      >
        <button
          type="button"
          className={`dock-pill-btn ${activeNav === "asosiy" ? "active" : ""}`}
          onClick={() => {
            setActiveNav("asosiy");
            setCartOpen(false);
            setFavoritesOpen(false);
            scrollTo("asosiy");
          }}
        >
          <Home size={16} strokeWidth={1.8} />
          <span>Asosiy</span>
        </button>

        <button
          type="button"
          className={`dock-pill-btn ${activeNav === "menyu" ? "active" : ""}`}
          onClick={() => {
            setActiveNav("menyu");
            setCartOpen(false);
            setFavoritesOpen(false);
            scrollTo("xizmatlar");
          }}
        >
          <LayoutGrid size={16} strokeWidth={1.8} />
          <span>Menyu</span>
        </button>

        <button
          type="button"
          className={`dock-pill-btn ${
            activeNav === "sevimli" || favoritesOpen ? "active" : ""
          }`}
          onClick={() => {
            hapticLight();
            setActiveNav("sevimli");
            setCartOpen(false);
            setFavoritesOpen(true);
          }}
        >
          <Heart size={16} strokeWidth={1.8} />
          {favoriteServices.length > 0 && (
            <span className="dock-count-badge">{favoriteServices.length}</span>
          )}
          <span>Sevimli</span>
        </button>

        <button
          type="button"
          className={`dock-pill-btn ${
            activeNav === "savat" || cartOpen ? "active" : ""
          }`}
          onClick={() => {
            hapticLight();
            setActiveNav("savat");
            setFavoritesOpen(false);
            setCartOpen(true);
          }}
        >
          <ShoppingBag size={16} strokeWidth={1.8} />
          {totalCount > 0 && (
            <span className="dock-count-badge">{totalCount}</span>
          )}
          <span>Savat</span>
        </button>

        <button
          type="button"
          className={`dock-pill-btn ${activeNav === "profil" ? "active" : ""}`}
          onClick={() => {
            setActiveNav("profil");
            setCartOpen(false);
            setFavoritesOpen(false);
            scrollTo("profil");
          }}
        >
          <User size={16} strokeWidth={1.8} />
          <span>Profil</span>
        </button>

        {isAdmin && (
          <button
            type="button"
            className="dock-pill-btn"
            onClick={() => {
              hapticLight();
              window.location.assign("/admin");
            }}
          >
            <Shield size={16} strokeWidth={1.8} />
            <span>Admin</span>
          </button>
        )}
      </nav>

      {/* SEVIMLILAR MODAL / DRAWER */}
      {favoritesOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => {
            hapticLight();
            setFavoritesOpen(false);
          }}
        >
          <div className="drawer-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div>
                <div className="mono" style={{ fontSize: 10, opacity: 0.7 }}>
                  SAQLANGAN XIZMATLAR
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 22,
                    fontWeight: 700,
                  }}
                >
                  Sevimli ({favoriteServices.length})
                </div>
              </div>
              <button
                type="button"
                className="drawer-close"
                onClick={() => {
                  hapticLight();
                  setFavoritesOpen(false);
                }}
                aria-label="Yopish"
              >
                <X size={16} />
              </button>
            </div>

            <div className="drawer-body">
              {favoriteServices.length === 0 ? (
                <div style={{ textAlign: "center", padding: "32px 12px" }}>
                  <Heart
                    size={34}
                    strokeWidth={1.5}
                    style={{ opacity: 0.45, marginBottom: 10 }}
                  />
                  <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>
                    Sevimlilar ro'yxati bo'sh
                  </div>
                  <div style={{ fontSize: 13, opacity: 0.7, marginBottom: 18 }}>
                    Yoqtirgan xizmatlaringizdagi yurak belgisini bosing.
                  </div>
                  <button
                    type="button"
                    className="submit-editorial-btn"
                    onClick={() => {
                      setFavoritesOpen(false);
                      setActiveNav("menyu");
                      scrollTo("xizmatlar");
                    }}
                  >
                    Menyuga o'tish <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                favoriteServices.map((s) => (
                  <div key={s.id} className="drawer-item">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>
                        {s.name}
                      </div>
                      <div
                        className="mono"
                        style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}
                      >
                        {s.duration} · {formatSum(s.newPrice)}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button
                        type="button"
                        className="mini-qty-milk"
                        onClick={() => toggleFavorite(s)}
                        aria-label="Sevimlidan olish"
                      >
                        <Trash2 size={11} />
                      </button>
                      <button
                        type="button"
                        className="cart-dock-cta"
                        onClick={() => addToCart(s)}
                      >
                        <Plus size={12} /> Savatga
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* SAVATCHA MODAL / DRAWER */}
      {cartOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => {
            hapticLight();
            setCartOpen(false);
          }}
        >
          <div className="drawer-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div>
                <div className="mono" style={{ fontSize: 10, opacity: 0.7 }}>
                  TANLANGAN XIZMATLAR
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 22,
                    fontWeight: 700,
                  }}
                >
                  Savatcha ({totalCount})
                </div>
              </div>
              <button
                type="button"
                className="drawer-close"
                onClick={() => {
                  hapticLight();
                  setCartOpen(false);
                }}
                aria-label="Yopish"
              >
                <X size={16} />
              </button>
            </div>

            <div className="drawer-body">
              {selectedServices.length === 0 ? (
                <div style={{ textAlign: "center", padding: "32px 12px" }}>
                  <ShoppingBag
                    size={34}
                    strokeWidth={1.5}
                    style={{ opacity: 0.45, marginBottom: 10 }}
                  />
                  <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>
                    Savatchangiz bo'sh
                  </div>
                  <div style={{ fontSize: 13, opacity: 0.7, marginBottom: 18 }}>
                    Xizmat yoki kombo paketni menyudan tanlang.
                  </div>
                  <button
                    type="button"
                    className="submit-editorial-btn"
                    onClick={() => {
                      setCartOpen(false);
                      scrollTo("xizmatlar");
                    }}
                  >
                    Menyuga o'tish <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                <>
                  {selectedServices.map((s) => (
                    <div key={s.id} className="drawer-item">
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>
                          {s.name}
                        </div>
                        <div className="mono" style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>
                          {s.duration} · {formatSum(s.newPrice)}
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <button
                          type="button"
                          className="mini-qty-milk"
                          onClick={() => changeQty(s.id, -1)}
                          aria-label="Kamaytirish"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="mono" style={{ fontSize: 12, fontWeight: 700, minWidth: 18, textAlign: "center" }}>
                          {s.qty}
                        </span>
                        <button
                          type="button"
                          className="mini-qty-milk"
                          onClick={() => changeQty(s.id, 1)}
                          aria-label="Ko'paytirish"
                        >
                          <Plus size={11} />
                        </button>
                        <button
                          type="button"
                          className="mini-qty-milk"
                          onClick={() => removeFromCart(s.id)}
                          aria-label="O'chirish"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  ))}

                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "14px 0 4px",
                      fontSize: 13.5,
                      cursor: "pointer",
                    }}
                  >
                    <span>Issiq sochiq va yuz kompressi (+25 000 so'm)</span>
                    <input
                      type="checkbox"
                      checked={includeTowel}
                      onChange={(e) => {
                        hapticLight();
                        setIncludeTowel(e.target.checked);
                      }}
                    />
                  </label>
                </>
              )}
            </div>

            {selectedServices.length > 0 && (
              <div className="drawer-foot">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 12,
                  }}
                >
                  <div>
                    <div className="mono" style={{ fontSize: 10.5, opacity: 0.7 }}>
                      UMUMIY VAQT: {totalMinutes} DAQIQA
                    </div>
                    <div className="mono" style={{ fontSize: 17, fontWeight: 700 }}>
                      {formatSum(totalAmount)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="nav-pill-btn"
                    onClick={() => {
                      setCartOpen(false);
                      scrollTo("xizmatlar");
                    }}
                  >
                    + Xizmat qo'shish
                  </button>
                </div>

                <button
                  type="button"
                  className="submit-editorial-btn"
                  onClick={() => {
                    setCartOpen(false);
                    scrollTo("bron");
                  }}
                >
                  Bron qilishga o'tish <ArrowRight size={17} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
