import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  ChevronRight,
  Clock,
  Compass,
  Crown,
  Flame,
  Home,
  Minus,
  Plus,
  RotateCcw,
  Scissors,
  ShoppingBag,
  Trash2,
  User,
  X,
} from "lucide-react";

const ONBOARDING_SLIDES = [
  {
    kicker: "I · TRADITSIYA",
    titleBefore: "Sukunat va ",
    titleAccent: "klassik mahorat",
    desc: "Shovqinsiz shaxsiy kabinetlar, tabiiy efir moylari va 2016-yildan beri sayqallangan erkaklar parvarishi.",
    Icon: Scissors,
  },
  {
    kicker: "II · MAROSIM",
    titleBefore: "52° issiq sochiq ",
    titleAccent: "va ustara",
    desc: "Har bir tashrif — yuz bug'i, xushbo'y losyonlar va ustaning millimetrigacha aniq qo'l mehnati.",
    Icon: Flame,
  },
  {
    kicker: "III · A'ZOLIK",
    titleBefore: "Shaxsiy klub ",
    titleAccent: "imtiyozi",
    desc: "O'zingizga mos usta va vaqtni 30 soniyada band qiling. Sizni faqat qulay kreslo kutadi.",
    Icon: Crown,
  },
];

const EDITORIAL_RITUALS = [
  {
    id: 1,
    label: "Skin Fade",
    tag: "SIGNATURE CUT",
    title: "Millimetrli Skin Fade",
    subtitle: "Noldan silliq o'tish va klassik qaychi texnikasi uyg'unligi.",
    img: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    label: "52° Kompress",
    tag: "HOT TOWEL RITUAL",
    title: "52° Issiq Sochiq",
    subtitle: "Evkalipt bug'i terini yumshatadi va to'liq dam olish bag'ishlaydi.",
    img: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    label: "Ustalar",
    tag: "MASTER BARBERS",
    title: "Klub Ustalarimiz",
    subtitle: "Sardor, Jasur, Aziz va Bekzod — ko'p yillik tajriba sohiblari.",
    img: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    label: "Kombo",
    tag: "FULL GROOMING",
    title: "To'liq Qiyofa Marosimi",
    subtitle: "Soch turmagi, soqol geometriyasi va yakuniy parvarish birgalikda.",
    img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80",
  },
];

const DEFAULT_BARBERS = [
  { name: "Sardor", specialty: "Top Barber" },
  { name: "Jasur", specialty: "Senior Barber" },
  { name: "Aziz", specialty: "Soqol ustasi" },
  { name: "Bekzod", specialty: "Master Barber" },
];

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

const UPSELL_PRICE = 25000;
const UPSELL_ITEM = {
  id: "upsell-hot-towel",
  name: "52° issiq sochiq va yuz kompressi",
  newPrice: UPSELL_PRICE,
  qty: 1,
};

const formatSum = (n) => `${Number(n || 0).toLocaleString("ru-RU")} SO'M`;

function getUpcomingDays() {
  const days = [];
  const weekDays = ["YAK", "DUSH", "SESH", "CHOR", "PAY", "JUM", "SHAN"];
  const months = [
    "YAN",
    "FEV",
    "MAR",
    "APR",
    "MAY",
    "IYN",
    "IYL",
    "AVG",
    "SEN",
    "OKT",
    "NOY",
    "DEK",
  ];
  for (let i = 0; i < 6; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().split("T")[0];
    const label =
      i === 0
        ? "BUGUN"
        : i === 1
        ? "ERTAGA"
        : `${d.getDate()} ${months[d.getMonth()]} · ${weekDays[d.getDay()]}`;
    days.push({ value: iso, label });
  }
  return days;
}

export default function App() {
  const tg = typeof window !== "undefined" ? window.Telegram?.WebApp : null;
  const tgUser = tg?.initDataUnsafe?.user;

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
    return localStorage.getItem("barber_user_name") || "Mehmon";
  }, [tgUser]);

  const [showPreloader, setShowPreloader] = useState(
    () => !sessionStorage.getItem("barber_preloaded")
  );
  const [showOnboarding, setShowOnboarding] = useState(
    () => !localStorage.getItem("barber_onboarded")
  );
  const [slideIdx, setSlideIdx] = useState(0);

  const [tab, setTab] = useState("home");
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState(DEFAULT_BARBERS);
  const [loadingServices, setLoadingServices] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("Barchasi");

  const [activeRitual, setActiveRitual] = useState(null);
  const [seenRituals, setSeenRituals] = useState([]);
  const [sheetService, setSheetService] = useState(null);

  const [cart, setCart] = useState([]);
  const [includeUpsell, setIncludeUpsell] = useState(false);

  const days = useMemo(() => getUpcomingDays(), []);
  const [customerName, setCustomerName] = useState(defaultName);
  const [phone, setPhone] = useState(
    () => localStorage.getItem("barber_user_phone") || "+998 "
  );
  const [barber, setBarber] = useState(DEFAULT_BARBERS[0].name);
  const [date, setDate] = useState(days[0].value);
  const [time, setTime] = useState("15:00");
  const [submitting, setSubmitting] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (tg) {
      tg.ready();
      tg.expand();
      try {
        tg.setHeaderColor("#080809");
        tg.setBackgroundColor("#080809");
      } catch {}
    }
  }, [tg]);

  useEffect(() => {
    if (!showPreloader) return;
    const t = setTimeout(() => {
      sessionStorage.setItem("barber_preloaded", "1");
      setShowPreloader(false);
    }, 1450);
    return () => clearTimeout(t);
  }, [showPreloader]);

  useEffect(() => {
    fetch("/api/services")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setServices(data);
      })
      .catch(() => showToast("XIZMATLAR YUKLANMADI"))
      .finally(() => setLoadingServices(false));

    fetch("/api/barbers")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setBarbers(data);
          setBarber(data[0].name);
        }
      })
      .catch(() => {});
  }, []);

  const loadBookings = () => {
    setLoadingBookings(true);
    fetch(`/api/bookings?telegramId=${encodeURIComponent(clientTelegramId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setBookings(data);
      })
      .catch(() => {})
      .finally(() => setLoadingBookings(false));
  };

  useEffect(() => {
    if (tab === "profile") {
      loadBookings();
    }
  }, [tab, clientTelegramId]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const finishOnboarding = () => {
    hapticLight();
    localStorage.setItem("barber_onboarded", "true");
    setShowOnboarding(false);
  };

  const categories = useMemo(() => {
    const cats = Array.from(new Set(services.map((s) => s.category)));
    return ["Barchasi", ...cats];
  }, [services]);

  const filteredServices = useMemo(() => {
    if (selectedCategory === "Barchasi") return services;
    return services.filter((s) => s.category === selectedCategory);
  }, [services, selectedCategory]);

  const addToCart = (service) => {
    hapticLight();
    setCart((prev) => {
      const existing = prev.find((item) => item.id === service.id);
      if (existing) {
        return prev.map((item) =>
          item.id === service.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...service, qty: 1 }];
    });
    showToast(`${service.name.toUpperCase()} TANLANDI`);
  };

  const updateQty = (id, delta) => {
    hapticLight();
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const servicesSubtotal = cart.reduce(
    (sum, i) => sum + Number(i.newPrice) * i.qty,
    0
  );
  const totalAmount =
    servicesSubtotal + (cart.length > 0 && includeUpsell ? UPSELL_PRICE : 0);

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    hapticLight();
    if (cart.length === 0) return;
    if (!customerName.trim() || phone.replace(/\D/g, "").length < 9) {
      showToast("ISM VA TELEFONNI KIRITING");
      return;
    }

    setSubmitting(true);
    localStorage.setItem("barber_user_name", customerName.trim());
    localStorage.setItem("barber_user_phone", phone.trim());

    const itemsPayload = cart.map((item) => ({
      id: item.id,
      name: item.name,
      newPrice: item.newPrice,
      qty: item.qty,
    }));

    if (includeUpsell) {
      itemsPayload.push(UPSELL_ITEM);
    }

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telegramId: clientTelegramId,
          name: customerName.trim(),
          phone: phone.trim(),
          items: itemsPayload,
          totalAmount,
          barber,
          date,
          time,
        }),
      });

      if (!res.ok) throw new Error("Booking failed");

      hapticSuccess();
      setCart([]);
      setIncludeUpsell(false);
      showToast("BRON TASDIQLANDI");

      if (tg && tg.initData) {
        setTimeout(() => {
          tg.close();
        }, 700);
      } else {
        setTab("profile");
        loadBookings();
      }
    } catch {
      showToast("XATOLIK YUZ BERDI");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReorder = (booking) => {
    hapticLight();
    const items = Array.isArray(booking.items) ? booking.items : [];
    const regularItems = [];
    let hasUpsell = false;

    for (const item of items) {
      if (item.id === UPSELL_ITEM.id) {
        hasUpsell = true;
      } else {
        const matched = services.find(
          (s) => s.id === item.id || s.name === item.name
        );
        regularItems.push({
          ...(matched || item),
          qty: item.qty || 1,
        });
      }
    }

    if (regularItems.length > 0) {
      setCart(regularItems);
      setIncludeUpsell(hasUpsell);
      if (booking.barber) setBarber(booking.barber);
      setTab("cart");
      showToast("TAKRORLASH UCHUN YUKLANDI");
    }
  };

  const switchTab = (nextTab) => {
    hapticLight();
    setTab(nextTab);
  };

  // Cinematic Preloader
  if (showPreloader) {
    return (
      <div className="preloader-screen">
        <div className="preloader-brand">BARBER &amp; CO.</div>
        <div className="preloader-line" />
        <div className="preloader-est">EST. 2016 · TASHKENT</div>
      </div>
    );
  }

  // Luxury 3-Slide Onboarding
  if (showOnboarding) {
    const slide = ONBOARDING_SLIDES[slideIdx];
    const SlideIcon = slide.Icon;
    const isLast = slideIdx === ONBOARDING_SLIDES.length - 1;
    const progressPct = ((slideIdx + 1) / ONBOARDING_SLIDES.length) * 100;

    return (
      <div className="onboarding-screen">
        <div className="onboarding-top">
          <span className="club-kicker">BARBER &amp; CO. · EST. 2016</span>
          <button className="skip-link" onClick={finishOnboarding}>
            O'TKAZISH
          </button>
        </div>

        <div className="onboarding-center">
          <div className="onboarding-emblem">
            <SlideIcon size={40} strokeWidth={1.3} />
          </div>
          <div className="club-kicker" style={{ marginBottom: 12 }}>
            {slide.kicker}
          </div>
          <h1 className="onboarding-title">
            {slide.titleBefore}
            <em>{slide.titleAccent}</em>
          </h1>
          <p className="onboarding-desc">{slide.desc}</p>
        </div>

        <div>
          <div className="gold-progress-track">
            <div
              className="gold-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <button
            className="gold-btn"
            onClick={() => {
              hapticLight();
              if (isLast) finishOnboarding();
              else setSlideIdx((s) => s + 1);
            }}
          >
            {isLast ? "KLUBGA KIRISH" : "DAVOM ETISH"}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  const renderEditorialCard = (service) => {
    const inCart = cart.find((c) => c.id === service.id);
    return (
      <div
        key={service.id}
        className="editorial-card"
        onClick={() => {
          hapticLight();
          setSheetService(service);
        }}
      >
        <div className="editorial-img-wrap">
          <img src={service.imageUrl} alt={service.name} />
          <div className="editorial-img-fade" />
          <span className="duration-gold-pill">{service.duration}</span>
          <span className="category-tag">{service.category}</span>
        </div>
        <div className="editorial-body">
          <h3 className="editorial-title">{service.name}</h3>
          <p className="editorial-desc">{service.description}</p>
          <div className="editorial-footer">
            <div>
              {service.oldPrice && (
                <span className="price-old-luxury">
                  {formatSum(service.oldPrice)}
                </span>
              )}
              <span className="price-gold-luxury">
                {formatSum(service.newPrice)}
              </span>
            </div>
            <button
              className={`gold-plus-btn ${inCart ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                addToCart(service);
              }}
              aria-label="Tanlash"
            >
              {inCart ? (
                <span>×{inCart.qty}</span>
              ) : (
                <Plus size={17} strokeWidth={2.2} />
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="club-shell">
      {toast && <div className="toast-luxury">{toast}</div>}

      {/* Top Header */}
      <header className="top-header">
        <div>
          <div className="header-club">PRIVATE GROOMING CLUB · TASHKENT</div>
          <h1 className="header-name">
            {tab === "home" && (
              <>
                Janob <em>{customerName.split(" ")[0]}</em>
              </>
            )}
            {tab === "catalog" && (
              <>
                Editorial <em>Menyu</em>
              </>
            )}
            {tab === "cart" && (
              <>
                Shaxsiy <em>Bron</em>
              </>
            )}
            {tab === "profile" && (
              <>
                Club <em>Pass</em>
              </>
            )}
          </h1>
        </div>
        <button
          className="header-crest"
          onClick={() => switchTab("catalog")}
          aria-label="Katalog"
        >
          <Scissors size={16} strokeWidth={1.6} />
        </button>
      </header>

      {/* HOME TAB */}
      {tab === "home" && (
        <>
          {/* VIP Membership Card */}
          <div className="section">
            <div className="vip-card">
              <div className="vip-top-row">
                <span className="vip-tier">MEMBER PASS · GOLD</span>
                <span className="vip-card-num">
                  NO. {String(clientTelegramId).slice(-4).padStart(4, "0")}
                </span>
              </div>
              <h2 className="vip-title">
                BARBER &amp; CO. <em>Sanctuary</em>
              </h2>
              <p className="vip-meta">45 daqiqa sukunat · 52° issiq sochiq</p>
              <button
                className="vip-cta"
                onClick={() => switchTab("catalog")}
              >
                VAQT BAND QILISH
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          {/* Marosimlar (Editorial Highlights) */}
          <div className="section" style={{ paddingBottom: 4 }}>
            <div className="section-head">
              <h3 className="section-heading">
                Klub <em>Marosimlari</em>
              </h3>
              <span className="club-kicker">EDITORIAL</span>
            </div>
          </div>
          <div className="rituals-row">
            {EDITORIAL_RITUALS.map((ritual) => (
              <button
                key={ritual.id}
                className="ritual-item"
                onClick={() => {
                  hapticLight();
                  setActiveRitual(ritual);
                  if (!seenRituals.includes(ritual.id)) {
                    setSeenRituals((prev) => [...prev, ritual.id]);
                  }
                }}
              >
                <div
                  className={`ritual-ring ${
                    seenRituals.includes(ritual.id) ? "seen" : ""
                  }`}
                >
                  <div className="ritual-inner">
                    <img src={ritual.img} alt={ritual.label} />
                  </div>
                </div>
                <span className="ritual-label">{ritual.label}</span>
              </button>
            ))}
          </div>

          {/* Featured Editorial Menu */}
          <div className="section" style={{ marginTop: 10 }}>
            <div className="section-head">
              <h3 className="section-heading">
                Tanlangan <em>Xizmatlar</em>
              </h3>
              <button
                className="section-link"
                onClick={() => switchTab("catalog")}
              >
                BARCHASI →
              </button>
            </div>

            {loadingServices ? (
              <div className="glass-box" style={{ color: "var(--muted)" }}>
                Xizmatlar yuklanmoqda...
              </div>
            ) : (
              <div className="editorial-list">
                {services.slice(0, 3).map(renderEditorialCard)}
              </div>
            )}
          </div>
        </>
      )}

      {/* CATALOG TAB (Editorial Menu) */}
      {tab === "catalog" && (
        <>
          <div className="filter-bar">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`filter-pill ${
                  selectedCategory === cat ? "active" : ""
                }`}
                onClick={() => {
                  hapticLight();
                  setSelectedCategory(cat);
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="section">
            <div className="editorial-list">
              {filteredServices.map(renderEditorialCard)}
            </div>
          </div>
        </>
      )}

      {/* CART & BOOKING TAB */}
      {tab === "cart" && (
        <div className="section">
          {cart.length === 0 ? (
            <div
              className="glass-box"
              style={{ textAlign: "center", padding: "48px 20px" }}
            >
              <ShoppingBag
                size={38}
                strokeWidth={1.3}
                color="var(--gold)"
                style={{ marginBottom: 14 }}
              />
              <h3
                className="serif"
                style={{ fontSize: 25, margin: "0 0 8px", color: "var(--ivory)" }}
              >
                Tanlovlar ro'yxati bo'sh
              </h3>
              <p
                style={{
                  fontSize: 13.5,
                  color: "var(--muted)",
                  margin: "0 0 22px",
                  lineHeight: 1.5,
                }}
              >
                Menyudan o'zingizga ma'qul xizmatni tanlab, klub tashrifini band
                qiling.
              </p>
              <button
                className="gold-btn"
                onClick={() => switchTab("catalog")}
              >
                MENYUGA O'TISH
              </button>
            </div>
          ) : (
            <form onSubmit={handleConfirmBooking}>
              {cart.map((item) => (
                <div key={item.id} className="glass-box">
                  <div className="cart-row">
                    <img
                      className="cart-img"
                      src={item.imageUrl}
                      alt={item.name}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        className="serif"
                        style={{ fontSize: 19, fontWeight: 600, marginBottom: 2 }}
                      >
                        {item.name}
                      </div>
                      <div className="price-gold-luxury" style={{ fontSize: 13 }}>
                        {formatSum(item.newPrice)}
                      </div>
                    </div>
                    <div className="qty-pill">
                      <button
                        type="button"
                        className="qty-icon-btn"
                        onClick={() => updateQty(item.id, -1)}
                      >
                        {item.qty === 1 ? (
                          <Trash2 size={13} />
                        ) : (
                          <Minus size={13} />
                        )}
                      </button>
                      <span
                        className="mono"
                        style={{ fontSize: 12, minWidth: 16, textAlign: "center" }}
                      >
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        className="qty-icon-btn"
                        onClick={() => updateQty(item.id, 1)}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Luxury Gold Upsell Switch */}
              <div
                className="glass-box"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 14,
                  background:
                    "linear-gradient(135deg, rgba(74,18,23,0.42), rgba(17,17,20,0.9))",
                }}
              >
                <div>
                  <div className="club-kicker" style={{ marginBottom: 4 }}>
                    QO'SHIMCHA MAROSIM
                  </div>
                  <div style={{ fontSize: 13.5, lineHeight: 1.4, color: "var(--ivory)" }}>
                    52° issiq sochiq va yuz kompressi{" "}
                    <span className="mono" style={{ color: "var(--gold)", fontSize: 11.5 }}>
                      (+25 000 SO'M)
                    </span>
                  </div>
                </div>
                <label className="gold-switch">
                  <input
                    type="checkbox"
                    checked={includeUpsell}
                    onChange={(e) => {
                      hapticLight();
                      setIncludeUpsell(e.target.checked);
                    }}
                  />
                  <span className="gold-slider" />
                </label>
              </div>

              <div className="glass-box">
                <div style={{ marginBottom: 14 }}>
                  <label className="luxury-label">Ismingiz</label>
                  <input
                    className="luxury-input"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ismingiz"
                    required
                  />
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label className="luxury-label">Telefon raqamingiz</label>
                  <input
                    className="luxury-input"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    required
                  />
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label className="luxury-label">Usta tanlovi</label>
                  <div className="barber-scroll">
                    {barbers.map((b) => (
                      <button
                        type="button"
                        key={b.name}
                        className={`barber-card ${
                          barber === b.name ? "active" : ""
                        }`}
                        onClick={() => {
                          hapticLight();
                          setBarber(b.name);
                        }}
                      >
                        <div
                          className="serif"
                          style={{ fontSize: 19, fontWeight: 600 }}
                        >
                          {b.name}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "var(--muted)",
                            marginTop: 2,
                          }}
                        >
                          {b.specialty || "Master Barber"}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label className="luxury-label">
                    <Calendar
                      size={11}
                      style={{ verticalAlign: "-1px", marginRight: 5 }}
                    />
                    Sana
                  </label>
                  <div className="slot-grid">
                    {days.map((d) => (
                      <button
                        type="button"
                        key={d.value}
                        className={`slot-pill ${
                          date === d.value ? "active" : ""
                        }`}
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

                <div>
                  <label className="luxury-label">
                    <Clock
                      size={11}
                      style={{ verticalAlign: "-1px", marginRight: 5 }}
                    />
                    Bo'sh soatlar
                  </label>
                  <div className="slot-grid">
                    {TIME_SLOTS.map((t) => (
                      <button
                        type="button"
                        key={t}
                        className={`slot-pill ${time === t ? "active" : ""}`}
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
              </div>

              <div
                className="glass-box"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span className="luxury-label" style={{ margin: 0 }}>
                  JAMI TO'LOV
                </span>
                <span className="price-gold-luxury" style={{ fontSize: 18 }}>
                  {formatSum(totalAmount)}
                </span>
              </div>

              <button type="submit" className="gold-btn" disabled={submitting}>
                {submitting ? "YUBORILMOQDA..." : "BRONNI TASDIQLASH"}
              </button>
            </form>
          )}
        </div>
      )}

      {/* PROFILE / CLUB PASS TAB */}
      {tab === "profile" && (
        <div className="section">
          <div className="vip-card" style={{ marginBottom: 20, padding: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  border: "1px solid var(--gold)",
                  background: "var(--oxblood-soft)",
                  display: "grid",
                  placeItems: "center",
                  fontFamily: "var(--serif)",
                  fontSize: 24,
                  color: "var(--gold-light)",
                }}
              >
                {(customerName || "M").charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="club-kicker">KLUB A'ZOSI</div>
                <div className="serif" style={{ fontSize: 23, fontWeight: 600 }}>
                  {customerName}
                </div>
                <div className="mono" style={{ fontSize: 10, color: "var(--muted)" }}>
                  ID · {clientTelegramId}
                </div>
              </div>
            </div>
          </div>

          <div className="section-head">
            <h3 className="section-heading">
              Mening <em>Chiptalarim</em>
            </h3>
            <button
              className="section-link"
              onClick={() => {
                hapticLight();
                loadBookings();
              }}
            >
              YANGILASH
            </button>
          </div>

          {loadingBookings ? (
            <div className="glass-box" style={{ color: "var(--muted)" }}>
              Yuklanmoqda...
            </div>
          ) : bookings.length === 0 ? (
            <div
              className="glass-box"
              style={{ textAlign: "center", padding: 36, color: "var(--muted)" }}
            >
              Hozircha faol yoki yakunlangan chiptalar yo'q.
            </div>
          ) : (
            bookings.map((b) => {
              const items = Array.isArray(b.items) ? b.items : [];
              const statusClass =
                b.status === "Bekor qilindi" ? "Bekor" : b.status;
              return (
                <div key={b.id} className="ticket-card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span className="mono" style={{ fontSize: 11, color: "var(--gold)" }}>
                      CLUB PASS #{String(b.id).padStart(4, "0")}
                    </span>
                    <span className={`ticket-status ${statusClass}`}>
                      {b.status}
                    </span>
                  </div>

                  <div
                    className="serif"
                    style={{ fontSize: 22, fontWeight: 600, marginTop: 10 }}
                  >
                    Usta {b.barber}
                  </div>
                  <div
                    className="mono"
                    style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}
                  >
                    {b.date} · {b.time}
                  </div>

                  <div className="ticket-divider" />

                  <div style={{ fontSize: 13.5, color: "var(--ivory)" }}>
                    {items.map((it, idx) => (
                      <div key={idx} style={{ marginBottom: 5 }}>
                        <span style={{ color: "var(--gold)", marginRight: 8 }}>
                          ◆
                        </span>
                        {it.name} {it.qty > 1 ? `×${it.qty}` : ""}
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 14,
                    }}
                  >
                    <span className="mono" style={{ fontSize: 10, color: "var(--muted)" }}>
                      UMUMIY QIYMAT
                    </span>
                    <span className="price-gold-luxury" style={{ fontSize: 15 }}>
                      {formatSum(b.totalAmount)}
                    </span>
                  </div>

                  <button
                    className="repeat-btn"
                    onClick={() => handleReorder(b)}
                  >
                    <RotateCcw size={13} />
                    Yana takrorlash
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Editorial Ritual Overlay */}
      {activeRitual && (
        <div
          className="ritual-modal"
          onClick={() => {
            hapticLight();
            setActiveRitual(null);
          }}
        >
          <img src={activeRitual.img} alt={activeRitual.title} />
          <div
            style={{
              position: "relative",
              zIndex: 2,
              padding: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span className="club-kicker">{activeRitual.tag}</span>
            <button
              className="sheet-close-btn"
              style={{ position: "static" }}
              onClick={() => setActiveRitual(null)}
            >
              <X size={16} />
            </button>
          </div>
          <div
            style={{
              position: "relative",
              zIndex: 2,
              padding: "32px 22px 42px",
              background:
                "linear-gradient(to top, rgba(8,8,9,0.96), transparent)",
            }}
          >
            <h2 className="serif" style={{ fontSize: 34, margin: "0 0 8px" }}>
              {activeRitual.title}
            </h2>
            <p style={{ fontSize: 14.5, color: "var(--muted)", margin: 0 }}>
              {activeRitual.subtitle}
            </p>
          </div>
        </div>
      )}

      {/* Bottom Sheet (Service Details) */}
      {sheetService && (
        <div
          className="sheet-overlay"
          onClick={() => {
            hapticLight();
            setSheetService(null);
          }}
        >
          <div className="sheet-glass" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-scroll">
              <div className="sheet-hero">
                <img src={sheetService.imageUrl} alt={sheetService.name} />
                <div className="sheet-hero-grad" />
                <button
                  className="sheet-close-btn"
                  onClick={() => {
                    hapticLight();
                    setSheetService(null);
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="sheet-body">
                <div className="club-kicker">
                  {sheetService.category} · {sheetService.duration}
                </div>
                <h2 className="sheet-title">{sheetService.name}</h2>

                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 12,
                    marginBottom: 14,
                  }}
                >
                  <span className="price-gold-luxury" style={{ fontSize: 20 }}>
                    {formatSum(sheetService.newPrice)}
                  </span>
                  {sheetService.oldPrice && (
                    <span className="price-old-luxury" style={{ fontSize: 13 }}>
                      {formatSum(sheetService.oldPrice)}
                    </span>
                  )}
                </div>

                <p
                  style={{
                    fontSize: 14,
                    lineHeight: 1.6,
                    color: "var(--muted)",
                    margin: 0,
                  }}
                >
                  {sheetService.description}
                </p>

                {Array.isArray(sheetService.features) &&
                  sheetService.features.length > 0 && (
                    <div style={{ marginTop: 20 }}>
                      <div className="club-kicker">MAROSIM BOSQICHLARI</div>
                      <ul className="diamond-list">
                        {sheetService.features.map((feat, idx) => (
                          <li key={idx}>
                            <span className="diamond-mark">◆</span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>
            </div>

            <div className="sheet-sticky">
              <button
                className="gold-btn"
                onClick={() => {
                  addToCart(sheetService);
                  setSheetService(null);
                }}
              >
                TANLASH — {formatSum(sheetService.newPrice)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Glassmorphism Dock */}
      <nav className="floating-dock">
        <button
          className={`dock-btn ${tab === "home" ? "active" : ""}`}
          onClick={() => switchTab("home")}
        >
          <Home size={19} strokeWidth={1.6} />
          <span>Klub</span>
        </button>
        <button
          className={`dock-btn ${tab === "catalog" ? "active" : ""}`}
          onClick={() => switchTab("catalog")}
        >
          <Compass size={19} strokeWidth={1.6} />
          <span>Menyu</span>
        </button>
        <button
          className={`dock-btn ${tab === "cart" ? "active" : ""}`}
          onClick={() => switchTab("cart")}
        >
          <ShoppingBag size={19} strokeWidth={1.6} />
          {cartCount > 0 && <span className="dock-badge">{cartCount}</span>}
          <span>Bron</span>
        </button>
        <button
          className={`dock-btn ${tab === "profile" ? "active" : ""}`}
          onClick={() => switchTab("profile")}
        >
          <User size={19} strokeWidth={1.6} />
          <span>Pass</span>
        </button>
      </nav>
    </div>
  );
}
