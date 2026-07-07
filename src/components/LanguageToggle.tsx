import React from "react";
import { Globe } from "lucide-react";

interface LanguageToggleProps {
  language: "en" | "fa";
  onToggle: (lang: "en" | "fa") => void;
}

export default function LanguageToggle({ language, onToggle }: LanguageToggleProps) {
  return (
    <button
      id="language-toggle-btn"
      onClick={() => onToggle(language === "en" ? "fa" : "en")}
      className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-700 dark:text-gray-200 text-xs font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition-all shadow-sm"
    >
      <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
      <span>{language === "en" ? "فارسی (FA)" : "English (EN)"}</span>
    </button>
  );
}
