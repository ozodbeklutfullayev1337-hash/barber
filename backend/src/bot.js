import { Bot, InlineKeyboard } from "grammy";

let botInstance = null;

export function getBot() {
  if (botInstance) return botInstance;
  const token = process.env.BOT_TOKEN;
  if (!token) return null;

  const bot = new Bot(token);

  bot.command("start", async (ctx) => {
    const webAppUrl =
      process.env.WEBAPP_URL ||
      process.env.RENDER_EXTERNAL_URL ||
      "http://localhost:5173";
    const firstName = ctx.from?.first_name || "Mehmon";

    const keyboard = new InlineKeyboard().webApp(
      "💈 BARBER & CO. ni ochish",
      webAppUrl
    );

    try {
      await ctx.reply(
        `Assalomu alaykum, ${firstName}!\n\nBARBER & CO. sartaroshxonasiga xush kelibsiz. Xizmatlarni ko'rish va onlayn navbat olish uchun quyidagi tugmani bosing:`,
        { reply_markup: keyboard }
      );
    } catch (err) {
      console.error("Failed to reply to /start:", err.message);
    }
  });

  bot.catch((err) => {
    console.error("Telegram bot error:", err.message);
  });

  botInstance = bot;
  return botInstance;
}

export async function startBot(attempt = 1) {
  const bot = getBot();
  if (!bot) {
    console.warn("BOT_TOKEN topilmadi, Telegram bot ishga tushirilmadi.");
    return;
  }

  try {
    const me = await bot.api.getMe();
    console.log(`Telegram bot ulandi: @${me.username}`);
    await bot.start({
      onStart: () => {
        console.log("Telegram bot polling boshlandi.");
      },
    });
  } catch (err) {
    const isConflict = err?.error_code === 409 || String(err?.message).includes("409");
    console.error("Telegram bot polling xatoligi:", err.message);
    if (isConflict && attempt <= 5) {
      console.warn(
        `Boshqa bot nusxasi ishlayotgani aniqlandi (409). 6 soniyadan keyin qayta urinish (${attempt}/5)...`
      );
      setTimeout(() => {
        startBot(attempt + 1);
      }, 6000);
    }
  }
}

export async function sendBookingConfirmation(telegramId) {
  const bot = getBot();
  if (!bot || !telegramId) return;
  const numericId = String(telegramId).trim();
  if (!/^\d+$/.test(numericId)) return;

  try {
    await bot.api.sendMessage(
      numericId,
      "Broningiz muvaffaqiyatli qabul qilindi! Administratorimiz tez orada bog'lanadi"
    );
  } catch (err) {
    console.error(
      `Mijozga (${numericId}) Telegram xabari yuborishda xatolik:`,
      err.message
    );
  }
}
