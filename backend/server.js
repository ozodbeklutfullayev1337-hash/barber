import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import {
  startBot,
  sendBookingConfirmation,
  sendAdminBookingAlert,
} from "./src/bot.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, ".env") });

const app = express();
const prisma = new PrismaClient();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

// SERVICES CRUD
app.get("/api/services", async (_req, res) => {
  try {
    const services = await prisma.service.findMany({
      orderBy: { id: "asc" },
    });
    res.json(services);
  } catch (err) {
    console.error("GET /api/services error:", err);
    res.status(500).json({ error: "Xizmatlarni olishda xatolik yuz berdi" });
  }
});

app.post("/api/services", async (req, res) => {
  try {
    const {
      imageUrl,
      name,
      description,
      features,
      oldPrice,
      newPrice,
      category,
      duration,
    } = req.body;

    if (!name || newPrice === undefined || !category || !duration) {
      return res
        .status(400)
        .json({ error: "Nomi, yangi narxi, kategoriyasi va vaqti majburiy" });
    }

    const parsedFeatures = Array.isArray(features)
      ? features.map((f) => String(f).trim()).filter(Boolean)
      : String(features || "")
          .split("\n")
          .map((f) => f.trim())
          .filter(Boolean);

    const service = await prisma.service.create({
      data: {
        imageUrl:
          imageUrl?.trim() ||
          "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80",
        name: String(name).trim(),
        description: String(description || "").trim(),
        features: parsedFeatures,
        oldPrice:
          oldPrice !== null && oldPrice !== undefined && oldPrice !== ""
            ? Number(oldPrice)
            : null,
        newPrice: Number(newPrice),
        category: String(category).trim(),
        duration: String(duration).trim(),
      },
    });

    res.status(201).json(service);
  } catch (err) {
    console.error("POST /api/services error:", err);
    res.status(500).json({ error: "Xizmat qo'shishda xatolik yuz berdi" });
  }
});

app.put("/api/services/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Noto'g'ri xizmat ID" });
    }

    const {
      imageUrl,
      name,
      description,
      features,
      oldPrice,
      newPrice,
      category,
      duration,
    } = req.body;

    const parsedFeatures = Array.isArray(features)
      ? features.map((f) => String(f).trim()).filter(Boolean)
      : String(features || "")
          .split("\n")
          .map((f) => f.trim())
          .filter(Boolean);

    const updated = await prisma.service.update({
      where: { id },
      data: {
        imageUrl:
          imageUrl?.trim() ||
          "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80",
        name: String(name).trim(),
        description: String(description || "").trim(),
        features: parsedFeatures,
        oldPrice:
          oldPrice !== null && oldPrice !== undefined && oldPrice !== ""
            ? Number(oldPrice)
            : null,
        newPrice: Number(newPrice),
        category: String(category).trim(),
        duration: String(duration).trim(),
      },
    });

    res.json(updated);
  } catch (err) {
    console.error("PUT /api/services/:id error:", err);
    res.status(500).json({ error: "Xizmatni yangilashda xatolik yuz berdi" });
  }
});

app.delete("/api/services/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Noto'g'ri xizmat ID" });
    }

    await prisma.service.delete({ where: { id } });
    res.json({ success: true, id });
  } catch (err) {
    console.error("DELETE /api/services/:id error:", err);
    res.status(500).json({ error: "Xizmatni o'chirishda xatolik yuz berdi" });
  }
});

// BOOKINGS
app.get("/api/bookings", async (req, res) => {
  try {
    const { telegramId } = req.query;

    const where = telegramId
      ? { user: { telegramId: String(telegramId) } }
      : {};

    const bookings = await prisma.booking.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(bookings);
  } catch (err) {
    console.error("GET /api/bookings error:", err);
    res.status(500).json({ error: "Bronlarni olishda xatolik yuz berdi" });
  }
});

app.post("/api/bookings", async (req, res) => {
  try {
    const {
      telegramId,
      name,
      phone,
      items,
      totalAmount,
      barber,
      date,
      time,
    } = req.body;

    if (
      !name ||
      !phone ||
      !Array.isArray(items) ||
      items.length === 0 ||
      !barber ||
      !date ||
      !time
    ) {
      return res
        .status(400)
        .json({ error: "Barcha bron ma'lumotlari to'liq bo'lishi kerak" });
    }

    const safeTelegramId = String(telegramId || `guest_${Date.now()}`).trim();

    const user = await prisma.user.upsert({
      where: { telegramId: safeTelegramId },
      update: {
        name: String(name).trim(),
        phone: String(phone).trim(),
      },
      create: {
        telegramId: safeTelegramId,
        name: String(name).trim(),
        phone: String(phone).trim(),
      },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        items,
        totalAmount: Number(totalAmount),
        barber: String(barber).trim(),
        date: String(date).trim(),
        time: String(time).trim(),
        status: "Kutilmoqda",
      },
      include: { user: true },
    });

    await Promise.allSettled([
      sendBookingConfirmation(safeTelegramId),
      sendAdminBookingAlert(booking),
    ]);

    res.status(201).json(booking);
  } catch (err) {
    console.error("POST /api/bookings error:", err);
    res.status(500).json({ error: "Bron yaratishda xatolik yuz berdi" });
  }
});

app.patch("/api/bookings/:id/status", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const allowedStatuses = [
      "Kutilmoqda",
      "Tasdiqlandi",
      "Yakunlandi",
      "Bekor qilindi",
    ];

    if (Number.isNaN(id) || !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: "Noto'g'ri ID yoki holat" });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status },
      include: { user: true },
    });

    res.json(updated);
  } catch (err) {
    console.error("PATCH /api/bookings/:id/status error:", err);
    res.status(500).json({ error: "Holatni yangilashda xatolik yuz berdi" });
  }
});

app.delete("/api/bookings/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Noto'g'ri bron ID" });
    }
    await prisma.booking.delete({ where: { id } });
    res.json({ success: true, id });
  } catch (err) {
    console.error("DELETE /api/bookings/:id error:", err);
    res.status(500).json({ error: "Bronni o'chirishda xatolik yuz berdi" });
  }
});

// USERS (Mijozlar bazasi)
app.get("/api/users", async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: { bookings: true },
      orderBy: { createdAt: "desc" },
    });

    const formatted = users.map((u) => {
      const activeBookings = u.bookings.filter(
        (b) => b.status !== "Bekor qilindi"
      );
      const totalSpent = activeBookings.reduce(
        (sum, b) => sum + Number(b.totalAmount || 0),
        0
      );
      return {
        id: u.id,
        telegramId: u.telegramId,
        name: u.name,
        phone: u.phone,
        createdAt: u.createdAt,
        bookingsCount: u.bookings.length,
        totalSpent,
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error("GET /api/users error:", err);
    res.status(500).json({ error: "Mijozlarni olishda xatolik yuz berdi" });
  }
});

// CATEGORIES CRUD
app.get("/api/categories", async (_req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { id: "asc" },
    });
    res.json(categories);
  } catch (err) {
    console.error("GET /api/categories error:", err);
    res.status(500).json({ error: "Kategoriyalarni olishda xatolik" });
  }
});

app.post("/api/categories", async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ error: "Kategoriya nomi majburiy" });
    }
    const created = await prisma.category.create({
      data: {
        name: name.trim(),
        description: String(description || "").trim(),
      },
    });
    res.status(201).json(created);
  } catch (err) {
    console.error("POST /api/categories error:", err);
    res.status(500).json({ error: "Kategoriya yaratishda xatolik" });
  }
});

app.put("/api/categories/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description } = req.body;
    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: String(name || "").trim(),
        description: String(description || "").trim(),
      },
    });
    res.json(updated);
  } catch (err) {
    console.error("PUT /api/categories/:id error:", err);
    res.status(500).json({ error: "Kategoriyani yangilashda xatolik" });
  }
});

app.delete("/api/categories/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.category.delete({ where: { id } });
    res.json({ success: true, id });
  } catch (err) {
    console.error("DELETE /api/categories/:id error:", err);
    res.status(500).json({ error: "Kategoriyani o'chirishda xatolik" });
  }
});

// BARBERS CRUD + STATS
const BARBER_FALLBACK_PROFILES = {
  Sardor: {
    experience: "7 yil tajriba",
    quote: "Har bir chiziq yuz tuzilishiga mos bo'lishi shart.",
    imageUrl:
      "https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?auto=format&fit=crop&w=600&q=80",
  },
  Jasur: {
    experience: "6 yil tajriba",
    quote: "Klassika hech qachon modadan qolmaydi.",
    imageUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
  },
  Aziz: {
    experience: "5 yil tajriba",
    quote: "Ustara va issiq sochiq — kunning eng sokin marosimi.",
    imageUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80",
  },
  Bekzod: {
    experience: "8 yil tajriba",
    quote: "Mukammallik mayda detallardan boshlanadi.",
    imageUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
  },
};

app.get("/api/barbers", async (_req, res) => {
  try {
    const [barbers, bookings] = await Promise.all([
      prisma.barber.findMany({ orderBy: { id: "asc" } }),
      prisma.booking.findMany(),
    ]);

    const enriched = barbers.map((barber) => {
      const barberBookings = bookings.filter((b) => b.barber === barber.name);
      const completedCount = barberBookings.filter(
        (b) => b.status === "Yakunlandi"
      ).length;
      const totalRevenue = barberBookings
        .filter((b) => b.status !== "Bekor qilindi")
        .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
      const fallback = BARBER_FALLBACK_PROFILES[barber.name];
      const defaultImg =
        "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=600&q=80";
      return {
        ...barber,
        experience:
          barber.experience && barber.experience !== "5 yil tajriba"
            ? barber.experience
            : fallback?.experience || barber.experience || "5 yil tajriba",
        quote:
          barber.quote &&
          barber.quote !== "Aniqlik va sukunat — haqiqiy uslubning asosi."
            ? barber.quote
            : fallback?.quote || barber.quote,
        imageUrl:
          barber.imageUrl && barber.imageUrl !== defaultImg
            ? barber.imageUrl
            : fallback?.imageUrl || barber.imageUrl || defaultImg,
        totalBookings: barberBookings.length,
        completedCount,
        totalRevenue,
      };
    });

    res.json(enriched);
  } catch (err) {
    console.error("GET /api/barbers error:", err);
    res.status(500).json({ error: "Ustalarni olishda xatolik" });
  }
});

app.post("/api/barbers", async (req, res) => {
  try {
    const { name, specialty, experience, quote, imageUrl, phone, isActive } =
      req.body;
    if (!name?.trim()) {
      return res.status(400).json({ error: "Usta ismi majburiy" });
    }
    const created = await prisma.barber.create({
      data: {
        name: name.trim(),
        specialty: String(specialty || "Senior Barber").trim(),
        experience: String(experience || "5 yil tajriba").trim(),
        quote: String(
          quote || "Aniqlik va sukunat — haqiqiy uslubning asosi."
        ).trim(),
        imageUrl:
          String(imageUrl || "").trim() ||
          "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=600&q=80",
        phone: String(phone || "").trim(),
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });
    res.status(201).json(created);
  } catch (err) {
    console.error("POST /api/barbers error:", err);
    res.status(500).json({ error: "Usta qo'shishda xatolik" });
  }
});

app.put("/api/barbers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, specialty, experience, quote, imageUrl, phone, isActive } =
      req.body;
    const updated = await prisma.barber.update({
      where: { id },
      data: {
        name: String(name || "").trim(),
        specialty: String(specialty || "Senior Barber").trim(),
        experience: String(experience || "5 yil tajriba").trim(),
        quote: String(
          quote || "Aniqlik va sukunat — haqiqiy uslubning asosi."
        ).trim(),
        imageUrl:
          String(imageUrl || "").trim() ||
          "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=600&q=80",
        phone: String(phone || "").trim(),
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });
    res.json(updated);
  } catch (err) {
    console.error("PUT /api/barbers/:id error:", err);
    res.status(500).json({ error: "Ustani yangilashda xatolik" });
  }
});

app.delete("/api/barbers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.barber.delete({ where: { id } });
    res.json({ success: true, id });
  } catch (err) {
    console.error("DELETE /api/barbers/:id error:", err);
    res.status(500).json({ error: "Ustani o'chirishda xatolik" });
  }
});

// SETTINGS
app.get("/api/settings", async (_req, res) => {
  try {
    let setting = await prisma.shopSetting.findFirst();
    if (!setting) {
      setting = await prisma.shopSetting.create({ data: {} });
    }
    res.json(setting);
  } catch (err) {
    console.error("GET /api/settings error:", err);
    res.status(500).json({ error: "Sozlamalarni olishda xatolik" });
  }
});

app.put("/api/settings", async (req, res) => {
  try {
    const { workHours, address, phone } = req.body;
    let setting = await prisma.shopSetting.findFirst();
    if (!setting) {
      setting = await prisma.shopSetting.create({
        data: { workHours, address, phone },
      });
    } else {
      setting = await prisma.shopSetting.update({
        where: { id: setting.id },
        data: {
          workHours: String(workHours || "").trim(),
          address: String(address || "").trim(),
          phone: String(phone || "").trim(),
        },
      });
    }
    res.json(setting);
  } catch (err) {
    console.error("PUT /api/settings error:", err);
    res.status(500).json({ error: "Sozlamalarni saqlashda xatolik" });
  }
});

// ANALYTICS
app.get("/api/analytics", async (_req, res) => {
  try {
    const [bookings, usersCount] = await Promise.all([
      prisma.booking.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.user.count(),
    ]);

    const todayStr = new Date().toISOString().split("T")[0];
    const activeBookings = bookings.filter((b) => b.status !== "Bekor qilindi");

    const todayRevenue = activeBookings
      .filter((b) => b.date === todayStr)
      .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);

    const totalRevenue = activeBookings.reduce(
      (sum, b) => sum + Number(b.totalAmount || 0),
      0
    );

    const avgCheck =
      activeBookings.length > 0
        ? Math.round(totalRevenue / activeBookings.length)
        : 0;

    const pendingCount = bookings.filter((b) => b.status === "Kutilmoqda").length;
    const confirmedCount = bookings.filter(
      (b) => b.status === "Tasdiqlandi"
    ).length;
    const completedCount = bookings.filter(
      (b) => b.status === "Yakunlandi"
    ).length;

    const monthNames = [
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
    const dailyRevenue = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().split("T")[0];
      const label = `${d.getDate()} ${monthNames[d.getMonth()]}`;
      const rev = activeBookings
        .filter((b) => {
          const bookingDay =
            b.date || new Date(b.createdAt).toISOString().split("T")[0];
          return bookingDay === iso;
        })
        .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
      dailyRevenue.push({ date: iso, label, revenue: rev });
    }

    const serviceCounts = {};
    for (const b of activeBookings) {
      const items = Array.isArray(b.items) ? b.items : [];
      for (const item of items) {
        const name = item.name || "Xizmat";
        serviceCounts[name] = (serviceCounts[name] || 0) + Number(item.qty || 1);
      }
    }
    const topServices = Object.entries(serviceCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    res.json({
      kpis: {
        todayRevenue,
        totalRevenue,
        totalBookings: bookings.length,
        avgCheck,
        pendingCount,
        confirmedCount,
        completedCount,
        usersCount,
      },
      dailyRevenue,
      topServices,
    });
  } catch (err) {
    console.error("GET /api/analytics error:", err);
    res.status(500).json({ error: "Analitikani hisoblashda xatolik" });
  }
});

// Unknown /api route handler
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint topilmadi" });
});

// Static frontends (Production on Render.com)
const adminDist = path.resolve(__dirname, "../admin/dist");
const miniappDist = path.resolve(__dirname, "../miniapp/dist");

app.use("/admin", express.static(adminDist));
app.get(/^\/admin(\/.*)?$/, (_req, res) => {
  res.sendFile(path.join(adminDist, "index.html"));
});

app.use("/", express.static(miniappDist));
app.get("*", (_req, res) => {
  res.sendFile(path.join(miniappDist, "index.html"));
});

async function seedReferenceDefaults() {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const catCount = await prisma.category.count();
      if (catCount === 0) {
        await prisma.category.createMany({
          data: [
            { name: "Soch", description: "Erkaklar soch kesimi va fade" },
            { name: "Soqol", description: "Soqol shakli, bug' va ustara" },
            { name: "Kombo", description: "Soch va soqol kompleks xizmatlari" },
          ],
        });
      }

      const barberCount = await prisma.barber.count();
      if (barberCount === 0) {
        await prisma.barber.createMany({
          data: [
            {
              name: "Sardor",
              specialty: "Top Barber · Skin Fade",
              phone: "+998 90 111 22 33",
            },
            {
              name: "Jasur",
              specialty: "Senior Barber · Klassik uslub",
              phone: "+998 90 222 33 44",
            },
            {
              name: "Aziz",
              specialty: "Barber · Soqol dizayni",
              phone: "+998 90 333 44 55",
            },
            {
              name: "Bekzod",
              specialty: "Master Barber · Kombo",
              phone: "+998 90 444 55 66",
            },
          ],
        });
      }

      const settingCount = await prisma.shopSetting.count();
      if (settingCount === 0) {
        await prisma.shopSetting.create({ data: {} });
      }
      return;
    } catch (err) {
      console.error(
        `Reference defaults seed attempt ${attempt} error:`,
        err.message
      );
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

app.listen(PORT, () => {
  console.log(`BARBER & CO. server http://localhost:${PORT} da ishga tushdi`);
  seedReferenceDefaults();
  startBot();
});
