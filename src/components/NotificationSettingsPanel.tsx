import React, { useState } from "react";
import { NotificationSettings } from "../types";
import { Save, HelpCircle, Bell, Mail, Send, Terminal, Shield } from "lucide-react";
import { TranslationDict } from "../utils/translations";

interface NotificationSettingsPanelProps {
  settings: NotificationSettings;
  onSave: (settings: NotificationSettings) => void;
  t: TranslationDict;
  lang: "en" | "fa";
}

export default function NotificationSettingsPanel({ settings, onSave, t, lang }: NotificationSettingsPanelProps) {
  const [managerEmail, setManagerEmail] = useState(settings.managerEmail || "");
  const [telegramBotToken, setTelegramBotToken] = useState(settings.telegramBotToken || "");
  const [telegramChatId, setTelegramChatId] = useState(settings.telegramChatId || "");
  const [discordWebhookUrl, setDiscordWebhookUrl] = useState(settings.discordWebhookUrl || "");
  const [smsSimulatedNumber, setSmsSimulatedNumber] = useState(settings.smsSimulatedNumber || "");
  const [webPushEnabled, setWebPushEnabled] = useState(settings.webPushEnabled || false);
  const [showTelegramHelp, setShowTelegramHelp] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      managerEmail,
      telegramBotToken,
      telegramChatId,
      discordWebhookUrl,
      smsSimulatedNumber,
      webPushEnabled,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div id="notification-settings-panel" className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-6 shadow-sm">
      <div className="flex items-center gap-3 border-b border-gray-100 dark:border-slate-800 pb-4 mb-5">
        <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400">
          <Bell className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h3 className="font-bold text-gray-800 dark:text-slate-100">{t.settings}</h3>
          <p className="text-xs text-gray-500">{t.mobileAlerts}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Alert Setup */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-gray-500" />
            <span>Manager Notification Email</span>
          </label>
          <input
            type="email"
            placeholder="e.g. manager@iranian-tech.ir"
            value={managerEmail}
            onChange={(e) => setManagerEmail(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-gray-200 dark:border-slate-800 rounded-lg bg-gray-50 dark:bg-slate-950 text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
          />
        </div>

        {/* Telegram Alert Setup */}
        <div className="border border-gray-100 dark:border-slate-800/80 rounded-xl p-4 bg-slate-50/50 dark:bg-slate-950/40">
          <div className="flex justify-between items-center mb-3">
            <label className="block text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
              <Send className="w-3.5 h-3.5 text-sky-500" />
              <span>Real Telegram Bot Notifications</span>
            </label>
            <button
              type="button"
              onClick={() => setShowTelegramHelp(!showTelegramHelp)}
              className="text-[10px] text-sky-600 hover:text-sky-700 dark:text-sky-400 font-semibold flex items-center gap-0.5"
            >
              <HelpCircle className="w-3 h-3" />
              <span>{lang === "en" ? "How to setup?" : "چگونه راه‌اندازی کنم؟"}</span>
            </button>
          </div>

          {showTelegramHelp && (
            <div className="text-[10px] text-gray-600 dark:text-slate-400 bg-sky-50 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/50 p-3 rounded-lg mb-3 leading-relaxed">
              <strong>Telegram Bot Setup Steps:</strong>
              <ol className="list-decimal list-inside space-y-1 mt-1">
                <li>Search for <strong>@BotFather</strong> on Telegram and send <code>/newbot</code>.</li>
                <li>Copy the provided <strong>HTTP API Token</strong> and paste it into the field below.</li>
                <li>Search for <strong>@userinfobot</strong> on Telegram, click start, and copy your <strong>Id</strong> (this is your Chat ID).</li>
                <li>Send a message to your new bot to initialize communication.</li>
                <li>Any new ticket will trigger an instant notification to your mobile phone via Telegram!</li>
              </ol>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <span className="block text-[10px] text-gray-500 dark:text-gray-400 mb-1">{t.telegramToken}</span>
              <input
                type="text"
                placeholder="e.g. 123456789:ABCdef..."
                value={telegramBotToken}
                onChange={(e) => setTelegramBotToken(e.target.value)}
                className="w-full text-[11px] px-3 py-2 border border-gray-200 dark:border-slate-800 rounded-lg bg-gray-50 dark:bg-slate-950 text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all font-mono"
              />
            </div>
            <div>
              <span className="block text-[10px] text-gray-500 dark:text-gray-400 mb-1">{t.telegramChatId}</span>
              <input
                type="text"
                placeholder="e.g. 987654321"
                value={telegramChatId}
                onChange={(e) => setTelegramChatId(e.target.value)}
                className="w-full text-[11px] px-3 py-2 border border-gray-200 dark:border-slate-800 rounded-lg bg-gray-50 dark:bg-slate-950 text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all font-mono"
              />
            </div>
          </div>
        </div>

        {/* Discord Webhook Setup */}
        <div className="border border-gray-100 dark:border-slate-800/80 rounded-xl p-4 bg-slate-50/50 dark:bg-slate-950/40">
          <label className="block text-xs font-bold text-gray-800 dark:text-gray-200 mb-2 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-indigo-500" />
            <span>Real Discord Webhook Integration</span>
          </label>
          <input
            type="text"
            placeholder="e.g. https://discord.com/api/webhooks/..."
            value={discordWebhookUrl}
            onChange={(e) => setDiscordWebhookUrl(e.target.value)}
            className="w-full text-[11px] px-3 py-2 border border-gray-200 dark:border-slate-800 rounded-lg bg-gray-50 dark:bg-slate-950 text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all font-mono"
          />
        </div>

        {/* Simulated Phone and Web Notifications */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between p-3 border border-gray-100 dark:border-slate-800 rounded-xl">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-500" />
              <div>
                <span className="block text-xs font-semibold text-gray-800 dark:text-gray-200">
                  {lang === "en" ? "Interactive Phone Simulator" : "شبیه‌ساز هوشمند موبایل"}
                </span>
                <span className="block text-[10px] text-gray-500">
                  {lang === "en" ? "Send mock SMS and lockscreen alerts" : "ارسال پیامک و هشدارهای شبیه‌ساز"}
                </span>
              </div>
            </div>
            <input
              type="text"
              placeholder="+98 912 345 6789"
              value={smsSimulatedNumber}
              onChange={(e) => setSmsSimulatedNumber(e.target.value)}
              className="w-32 text-xs px-2.5 py-1.5 border border-gray-200 dark:border-slate-800 rounded-lg bg-gray-50 dark:bg-slate-950 text-gray-800 dark:text-slate-100 text-center font-mono"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full text-xs py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{t.saveSettings}</span>
        </button>

        {savedSuccess && (
          <div className="text-[11px] text-center text-emerald-600 dark:text-emerald-400 font-semibold animate-pulse mt-2">
            ✓ {lang === "en" ? "Notification settings updated!" : "تنظیمات اطلاع‌رسانی با موفقیت ذخیره شد!"}
          </div>
        )}
      </form>
    </div>
  );
}
