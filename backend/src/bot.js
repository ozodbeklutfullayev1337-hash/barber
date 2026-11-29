import { Bot, InlineKeyboard } from "grammy";

const token = process.env.BOT_TOKEN;

export const bot = token ? new Bot(token) : null;

if (bot) {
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
}

export async function startBot() {
  if (!bot) {
    console.warn("BOT_TOKEN topilmadi, Telegram bot ishga tushirilmadi.");
    return;
  }

  try {
    const me = await bot.api.getMe();
    console.log(`Telegram bot ulandi: @${me.username}`);
    bot.start({
      onStart: () => {
        console.log("Telegram bot polling boshlandi.");
      },
    });
  } catch (err) {
    console.error("Telegram botni ishga tushirishda xatolik:", err.message);
  }
}

export async function sendBookingConfirmation(telegramId) {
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
