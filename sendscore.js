// serverless function for Vercel to forward game score to Telegram
// environment variables TELEGRAM_TOKEN and TELEGRAM_CHAT_ID should be set in Vercel dashboard
import fetch from "node-fetch";

export default async function handler(req, res) {
  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({ error: "Missing Telegram token or chat ID env var" });
  }

  const baseUrl = `https://api.telegram.org/bot${token}`;

  // handle incoming webhook from Telegram (POST) or score submission
  if (req.method === "POST") {
    const body = req.body;
    console.log("received POST", JSON.stringify(body));

    // if the client game posted a score, forward it to the chat and return early
    if (body.user !== undefined && body.score !== undefined) {
      try {
        const text = `Game over! ${body.user} scored ${body.score}`;
        await fetch(`${baseUrl}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text }),
        });
        return res.status(200).json({ ok: true });
      } catch (err) {
        return res.status(500).json({ error: err.message });
      }
    }

    // /start command -> send welcome message
    if (body.message && body.message.text === "/start") {
      const chatId = body.message.chat.id;
      const text = "👋 Hello player\nWelcome To FunFap Tap Game\nTap To Earn more, Join The Leaderboard\nAnd Join The Movement";
      const keyboard = {
        inline_keyboard: [
          [{ text: "🚀 Launch Game",        url: "https://funfaptapgame.vercel.app" }],
          [{ text: "💰 My Points (soon)",    callback_data: "points" }],
          [{ text: "🏆 Leaderboard (soon)",  callback_data: "leaderboard" }],
          [{ text: "🔗 Referral link (soon)", callback_data: "referral" }],
        ],
      };

      try {
        await fetch(`${baseUrl}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text, reply_markup: keyboard }),
        });
        return res.status(200).json({ ok: true });
      } catch (err) {
        return res.status(500).json({ error: err.message });
      }
    }

    // callback query from inline keyboard
    if (body.callback_query) {
      const callback = body.callback_query;
      const chatId = callback.message.chat.id;
      const data = callback.data; // 'launch', 'points', etc.

      // acknowledge the callback (removes loading spinner)
      await fetch(`${baseUrl}/answerCallbackQuery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callback_query_id: callback.id }),
      });

      // send a follow‑up message depending on the button
      let replyText;
      switch (data) {
        case "launch":
          replyText = "Ready to launch the game!";
          break;
        case "points":
          replyText = "💰 My Points feature coming soon";
          break;
        case "leaderboard":
          replyText = "🏆 Leaderboard coming soon";
          break;
        case "referral":
          replyText = "🔗 Referral link coming soon";
          break;
        default:
          replyText = "❌ Unknown action";
      }

      try {
        await fetch(`${baseUrl}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text: replyText }),
        });
        return res.status(200).json({ ok: true });
      } catch (err) {
        return res.status(500).json({ error: err.message });
      }
    }

    console.log("POST received but no action matched");
    return res.status(200).json({ ok: true });
  }

  // GET handlers for manual triggers (score/welcome)
  const { score, welcome } = req.query;

  // Send welcome manually
  if (welcome) {
    const text = "👋 Hello player\nWelcome To FunFap Tap Game\nTap To Earn more, Join The Leaderboard\nAnd Join The Movement";
    const keyboard = {
      inline_keyboard: [
        [{ text: "🚀 Launch Game",        url: "https://funfaptapgame.vercel.app" }],
        [{ text: "💰 My Points (soon)",    callback_data: "points" }],
        [{ text: "🏆 Leaderboard (soon)",  callback_data: "leaderboard" }],
        [{ text: "🔗 Referral link (soon)", callback_data: "referral" }],
      ],
    };

    try {
      await fetch(`${baseUrl}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text, reply_markup: keyboard }),
      });
      return res.status(200).json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  // Send score manually via GET
  if (score === undefined) {
    return res.status(400).json({ error: "Score query parameter required" });
  }

  try {
    await fetch(`${baseUrl}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(`Game over! Score: ${score}`)}`);
    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}