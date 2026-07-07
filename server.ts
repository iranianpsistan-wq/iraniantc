import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// In-memory notification queue for the simulated manager phone
interface NotificationAlert {
  id: string;
  ticketId: string;
  title: string;
  customerName: string;
  description: string;
  severity: string;
  timestamp: string;
  status: string;
}

const notificationsQueue: NotificationAlert[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini Client
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  // API 1: Generate AI troubleshooting suggestions
  app.post("/api/gemini/suggest", async (req, res) => {
    try {
      const { title, description, deviceType } = req.body;
      if (!description) {
        return res.status(400).json({ error: "Description is required" });
      }

      if (!ai) {
        return res.status(503).json({ 
          error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets." 
        });
      }

      const prompt = `You are an expert technician for Iranian Engineering Technology (فناوری مهندسی ایرانیان), a leading security systems repair and support firm in Iran.
Analyze the following problem reported by a customer regarding their security system:
Device Type: ${deviceType || 'CCTV Camera / Burglar Alarm'}
Problem Title: ${title || 'Unspecified'}
Description: ${description}

Provide a polite, professional 3-step immediate troubleshooting guide in Persian (Farsi) and English. 
Format the response clearly with:
1. "Immediate Action" (what to check right now, e.g. power, cables, indicators) in both Farsi and English.
2. "AI Technical Diagnosis" (what the likely cause is, e.g. sensor failure, IP conflict, adapter failure) in both Farsi and English.
3. "Safety Advisory" (warnings or next steps while waiting for the technician) in both Farsi and English.

Keep the advice practical, specific to CCTV or burglar alarms, and highly professional. Use formatting like bullet points. Avoid markdown symbols in headings if possible, use simple HTML or text structure, but markdown is fine since we can parse it. Keep it concise.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      res.json({ suggestion: response.text });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(500).json({ error: error.message || "Failed to generate suggestions" });
    }
  });

  // API 2: Trigger notifications (Telegram, Discord, and local queue)
  app.post("/api/notify", async (req, res) => {
    try {
      const { ticketId, title, customerName, description, severity, settings } = req.body;

      const newAlert: NotificationAlert = {
        id: Math.random().toString(36).substring(7),
        ticketId: ticketId || "Unknown",
        title: title || "New Support Request",
        customerName: customerName || "Customer",
        description: description || "",
        severity: severity || "medium",
        timestamp: new Date().toISOString(),
        status: "unread",
      };

      // Push to the local simulation queue (for the browser mobile preview)
      notificationsQueue.push(newAlert);
      // Keep only the last 30 notifications in queue
      if (notificationsQueue.length > 30) {
        notificationsQueue.shift();
      }

      const results: { telegram?: string; discord?: string; local: string } = {
        local: "Notification pushed to simulated manager phone",
      };

      // 1. Real Telegram Integration (if configured)
      if (settings?.telegramBotToken && settings?.telegramChatId) {
        try {
          const messageText = `🔔 *Iranian Engineering Technology*
*New Support Request!*
---------------------------------------
👤 *Customer:* ${customerName}
📁 *Category:* ${title}
⚠️ *Severity:* ${severity.toUpperCase()}
📝 *Details:* ${description}
🔗 *Ticket ID:* ${ticketId}
---------------------------------------
⚙️ Log in to the manager dashboard to respond.`;

          const telegramUrl = `https://api.telegram.org/bot${settings.telegramBotToken}/sendMessage`;
          const response = await fetch(telegramUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: settings.telegramChatId,
              text: messageText,
              parse_mode: "Markdown",
            }),
          });

          if (response.ok) {
            results.telegram = "Notification successfully sent to manager Telegram!";
          } else {
            const data = await response.json();
            results.telegram = `Telegram API Error: ${data.description || "Unknown"}`;
          }
        } catch (err: any) {
          results.telegram = `Failed to send Telegram: ${err.message}`;
        }
      }

      // 2. Real Discord Webhook Integration (if configured)
      if (settings?.discordWebhookUrl) {
        try {
          const embed = {
            title: "🔔 New Support Request",
            description: description,
            color: severity === "critical" ? 15158332 : severity === "high" ? 15105536 : 3066993,
            fields: [
              { name: "Customer", value: customerName, inline: true },
              { name: "Topic", value: title, inline: true },
              { name: "Severity", value: severity.toUpperCase(), inline: true },
              { name: "Ticket ID", value: ticketId, inline: false },
            ],
            footer: { text: "Iranian Engineering Technology" },
            timestamp: new Date().toISOString(),
          };

          const response = await fetch(settings.discordWebhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ embeds: [embed] }),
          });

          if (response.ok) {
            results.discord = "Notification successfully sent to manager Discord Webhook!";
          } else {
            results.discord = `Discord API returned status: ${response.status}`;
          }
        } catch (err: any) {
          results.discord = `Failed to send Discord: ${err.message}`;
        }
      }

      res.json({ success: true, results, alert: newAlert });
    } catch (error: any) {
      console.error("Notification API error:", error);
      res.status(500).json({ error: error.message || "Failed to process notification" });
    }
  });

  // API 3: Poll notification queue (for the simulated mobile phone interface)
  app.get("/api/notifications/poll", (req, res) => {
    res.json(notificationsQueue);
  });

  // API 4: Clear simulated notifications
  app.post("/api/notifications/clear", (req, res) => {
    notificationsQueue.length = 0;
    res.json({ success: true });
  });

  // Serve Vite in development, serve build directory in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
