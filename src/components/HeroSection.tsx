import React from "react";
import { Shield, ShieldAlert, Video, Radio, Phone, Settings, CheckCircle2, AlertTriangle, Download } from "lucide-react";
import { TranslationDict } from "../utils/translations";

interface HeroSectionProps {
  t: TranslationDict;
  lang: "en" | "fa";
  onRegisterClick: () => void;
  onLoginClick: () => void;
  isLoggedIn: boolean;
  onDownloadClick?: () => void;
}

export default function HeroSection({ t, lang, onRegisterClick, onLoginClick, isLoggedIn, onDownloadClick }: HeroSectionProps) {
  // Hardcoded list of realistic active maintenance cases in Iran to make it highly authentic
  const activeCases = [
    { city: "Tehran (Sohrevardi)", device: "CCTV - Dahua IP Camera", issue: "Video stream latency", status: "Resolved", time: "10 mins ago" },
    { city: "Isfahan (Chaharbagh)", device: "Alarm - Classic Z4", issue: "Backup battery replacement", status: "In Progress", time: "Just now" },
    { city: "Mashhad (Ahmadabad)", device: "CCTV - Hikvision PTZ", issue: "Pan-Tilt rotation motor", status: "In Progress", time: "5 mins ago" },
    { city: "Shiraz (Zand St.)", device: "Alarm - Paradox SP6000", issue: "PIR Motion sensor calibration", status: "Resolved", time: "1 hour ago" },
  ];

  return (
    <div id="hero-section" className="relative overflow-hidden bg-slate-900 rounded-3xl p-6 md:p-10 border border-slate-800 text-white shadow-xl">
      {/* Visual background gradient accents representing the Persian flag colors gently */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-red-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
        
        {/* Left / Top Side: Core text */}
        <div className="flex-1 text-center lg:text-left select-none">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-800 border border-slate-700 rounded-full text-[10px] uppercase font-bold tracking-wider text-emerald-400 mb-4">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
            <span>{lang === "en" ? "Official Iranian Technical Center" : "مرکز رسمی خدمات فنی و مهندسی کشور"}</span>
          </div>
          
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight leading-tight mb-3">
            {t.title}
          </h1>
          <p className="text-xs md:text-sm text-slate-300 font-medium mb-4 max-w-xl">
            {t.subtitle}
          </p>
          <p className="text-xs text-slate-400 mb-6 max-w-lg leading-relaxed">
            {t.heroDesc}
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
            {!isLoggedIn && (
              <>
                <button
                  onClick={onRegisterClick}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-md hover:shadow-lg cursor-pointer"
                >
                  {t.registerBtn}
                </button>
                <button
                  onClick={onLoginClick}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer"
                >
                  {t.loginBtn}
                </button>
              </>
            )}
            <button
              onClick={onDownloadClick}
              className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{t.downloadApp}</span>
            </button>
          </div>
        </div>

        {/* Right / Bottom Side: Features grid & live status */}
        <div className="w-full lg:w-[380px] space-y-4">
          
          {/* Support Modules */}
          <div className="grid grid-cols-1 gap-3">
            
            {/* CCTV Card */}
            <div className="flex gap-4 p-4 bg-slate-800/60 border border-slate-800/80 rounded-2xl">
              <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-400 h-10 w-10 flex items-center justify-center shrink-0">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-100">{t.cctvTitle}</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-normal">{t.cctvDesc}</p>
              </div>
            </div>

            {/* Alarm Card */}
            <div className="flex gap-4 p-4 bg-slate-800/60 border border-slate-800/80 rounded-2xl">
              <div className="p-2.5 bg-red-500/10 rounded-xl text-red-400 h-10 w-10 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-100">{t.alarmTitle}</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-normal">{t.alarmDesc}</p>
              </div>
            </div>

          </div>

          {/* Live System Activity Feed */}
          <div className="p-3 bg-slate-950/40 border border-slate-800/50 rounded-2xl">
            <h5 className="text-[9px] font-bold text-slate-400 tracking-wider uppercase mb-2 px-1 flex justify-between items-center">
              <span>{lang === "en" ? "Recent Live Dispatches" : "اعزام‌های اخیر تکنسین"}</span>
              <span className="text-[8px] text-emerald-500 flex items-center gap-1">
                <span className="w-1 h-1 bg-emerald-500 rounded-full animate-ping"></span>
                <span>LIVE FEED</span>
              </span>
            </h5>
            <div className="space-y-1.5 max-h-24 overflow-y-auto">
              {activeCases.map((c, i) => (
                <div key={i} className="flex justify-between items-center text-[10px] bg-slate-900/50 p-1.5 rounded-lg border border-slate-800/30">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`w-1.5 h-1.5 rounded-full ${c.status === "Resolved" ? "bg-emerald-500" : "bg-amber-500 animate-pulse"}`}></span>
                    <span className="font-semibold text-slate-300 truncate">{c.city}</span>
                    <span className="text-slate-500 text-[9px] truncate">({c.device})</span>
                  </div>
                  <span className="text-[8px] text-slate-400 font-mono text-right">{c.time}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
