import React, { useState } from "react";
import { 
  User, Mail, Phone, MapPin, Building, Clock, Edit2, Save, X, 
  Check, Shield, ClipboardList, CheckCircle, AlertTriangle, AlertCircle 
} from "lucide-react";
import { UserProfile, Ticket } from "../types";

// Define local translations for profile-specific elements
const profileTranslations = {
  en: {
    personalDetails: "Personal Details",
    editProfile: "Edit Profile",
    saveChanges: "Save Changes",
    cancel: "Cancel",
    fullName: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    company: "Company / Shop Name (Optional)",
    address: "Primary Service Address",
    preferredTime: "Preferred Technician Visit Time",
    morning: "Morning (9:00 - 13:00)",
    evening: "Evening (14:00 - 18:00)",
    noPreference: "No Preference",
    memberSince: "Client Since",
    role: "Account Role",
    customer: "Customer",
    admin: "Manager",
    securityBadge: "Secure Profile Data",
    securityDesc: "Your details are encrypted and securely stored. Access is strictly limited to you and our verified engineering managers.",
    statistics: "Support History Statistics",
    totalTickets: "Total Submissions",
    pendingTickets: "Pending Review",
    activeTickets: "Active Repairs",
    resolvedTickets: "Resolved & Closed",
    successMsg: "Profile updated successfully!",
    errorMsg: "Failed to update profile. Please check your inputs.",
    validationName: "Name is required",
    validationPhone: "Valid phone number is required (min 10 characters)"
  },
  fa: {
    personalDetails: "اطلاعات کاربری و شناسایی",
    editProfile: "ویرایش پروفایل",
    saveChanges: "ذخیره تغییرات",
    cancel: "انصراف",
    fullName: "نام و نام خانوادگی",
    email: "نشانی ایمیل",
    phone: "شماره تلفن همراه",
    company: "نام فروشگاه / شرکت (اختیاری)",
    address: "آدرس پیش‌فرض محل اعزام تکنسین",
    preferredTime: "ساعت ترجیحی حضور تکنسین",
    morning: "صبح‌ها (۹:۰۰ الی ۱۳:۰۰)",
    evening: "عصرها (۱۴:۰۰ الی ۱۸:۰۰)",
    noPreference: "بدون تفاوت",
    memberSince: "عضویت از تاریخ",
    role: "نقش کاربری",
    customer: "مشتری پشتیبانی",
    admin: "مدیر ارشد سیستم",
    securityBadge: "ذخیره‌سازی امن اطلاعات مشتریان",
    securityDesc: "اطلاعات شما به صورت مجزا و کاملاً امن ذخیره می‌گردد. دسترسی به این پرونده فقط برای شما و مدیریت فنی مجاز است.",
    statistics: "آمار تاریخچه خدمات پشتیبانی",
    totalTickets: "کل درخواست‌های ثبت شده",
    pendingTickets: "در انتظار تخصیص تکنسین",
    activeTickets: "در حال تعمیر و عیب‌یابی",
    resolvedTickets: "حل شده و خاتمه یافته",
    successMsg: "پروفایل کاربری با موفقیت بروزرسانی شد!",
    errorMsg: "خطا در بروزرسانی اطلاعات. لطفا فیلدها را بررسی نمایید.",
    validationName: "وارد کردن نام و نام خانوادگی الزامی است",
    validationPhone: "شماره تلفن همراه معتبر الزامی است (حداقل ۱۰ رقم)"
  }
};

interface CustomerProfilePanelProps {
  user: UserProfile & {
    company?: string;
    address?: string;
    preferredTime?: "morning" | "evening" | "any";
  };
  tickets: Ticket[];
  lang: "en" | "fa";
  onUpdateProfile: (updatedData: Partial<UserProfile & { company?: string; address?: string; preferredTime?: "morning" | "evening" | "any" }>) => Promise<boolean>;
}

export default function CustomerProfilePanel({ user, tickets, lang, onUpdateProfile }: CustomerProfilePanelProps) {
  const t = profileTranslations[lang];

  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user.fullName || "");
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || "");
  const [company, setCompany] = useState(user.company || "");
  const [address, setAddress] = useState(user.address || "");
  const [preferredTime, setPreferredTime] = useState<"morning" | "evening" | "any">(user.preferredTime || "any");

  // Status message states
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Compute ticket stats for history tracking
  const totalCount = tickets.length;
  const pendingCount = tickets.filter(tk => tk.status === "pending").length;
  const activeCount = tickets.filter(tk => tk.status === "in_progress").length;
  const resolvedCount = tickets.filter(tk => tk.status === "resolved").length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    // Validate
    if (!fullName.trim()) {
      setStatusMsg({ type: "error", text: t.validationName });
      return;
    }
    if (phoneNumber.trim().length < 10) {
      setStatusMsg({ type: "error", text: t.validationPhone });
      return;
    }

    setIsSaving(true);
    try {
      const success = await onUpdateProfile({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        company: company.trim(),
        address: address.trim(),
        preferredTime
      });

      if (success) {
        setStatusMsg({ type: "success", text: t.successMsg });
        setIsEditing(false);
        setTimeout(() => setStatusMsg(null), 4000);
      } else {
        setStatusMsg({ type: "error", text: t.errorMsg });
      }
    } catch (err) {
      setStatusMsg({ type: "error", text: t.errorMsg });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset state to original values
    setFullName(user.fullName || "");
    setPhoneNumber(user.phoneNumber || "");
    setCompany(user.company || "");
    setAddress(user.address || "");
    setPreferredTime(user.preferredTime || "any");
    setIsEditing(false);
    setStatusMsg(null);
  };

  // Get initial letters of fullname for avatar placeholder
  const avatarInitials = fullName
    ? fullName.split(" ").slice(0, 2).map(n => n[0]).join("")
    : "U";

  return (
    <div id="customer-profile-management-root" className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden p-6">
      
      {/* Profile Header Block */}
      <div className="flex flex-col md:flex-row items-center gap-5 border-b border-gray-100 dark:border-slate-800 pb-6 mb-6">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 via-emerald-600 to-teal-500 p-0.5 shadow-md flex items-center justify-center">
            <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
              <span className="text-emerald-400 font-extrabold text-lg select-none">
                {avatarInitials}
              </span>
            </div>
          </div>
          <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-1 border-2 border-white dark:border-slate-900">
            <Check className="w-3 h-3" />
          </div>
        </div>

        <div className="text-center md:text-right flex-1">
          <h3 className="text-base font-black text-gray-900 dark:text-slate-100">
            {fullName || user.fullName}
          </h3>
          <p className="text-xs text-gray-400 mt-1 font-mono">
            {user.email}
          </p>
          <div className="flex flex-wrap gap-2 justify-center md:justify-start mt-2">
            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 px-2 py-0.5 rounded-full font-bold">
              {t.memberSince}: {new Date(user.createdAt || Date.now()).toLocaleDateString(lang === "fa" ? "fa-IR" : "en-US")}
            </span>
            <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
              <Shield className="w-3 h-3" />
              {t.role}: {user.role === "admin" ? t.admin : t.customer}
            </span>
          </div>
        </div>

        {!isEditing && (
          <button
            id="edit-profile-trigger-btn"
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
          >
            <Edit2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>{t.editProfile}</span>
          </button>
        )}
      </div>

      {statusMsg && (
        <div id="profile-status-alert" className={`p-3 rounded-xl text-xs font-bold mb-4 text-right flex items-center gap-2 ${
          statusMsg.type === "success" 
            ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-950" 
            : "bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-950"
        }`}>
          {statusMsg.type === "success" ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Main Grid: Details Form + Support Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Form Column */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="text-xs font-bold text-gray-800 dark:text-slate-300 mb-2 border-r-2 border-emerald-500 pr-2 leading-none">
            {t.personalDetails}
          </h4>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t.fullName}</label>
                <div className="relative">
                  <User className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full text-xs pr-10 pl-3 py-3 bg-gray-50/50 disabled:bg-gray-100/50 dark:bg-slate-950 dark:disabled:bg-slate-950/40 border border-gray-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-slate-200 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t.phone}</label>
                <div className="relative">
                  <Phone className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    disabled={!isEditing}
                    placeholder="09123456789"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full text-xs pr-10 pl-3 py-3 bg-gray-50/50 disabled:bg-gray-100/50 dark:bg-slate-950 dark:disabled:bg-slate-950/40 border border-gray-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-slate-200 transition-all font-mono text-left"
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t.email}</label>
                <div className="relative">
                  <Mail className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    disabled={true} // Email is immutable as it is the login id
                    value={user.email}
                    className="w-full text-xs pr-10 pl-3 py-3 bg-gray-100/50 dark:bg-slate-950/40 border border-gray-200 dark:border-slate-800 rounded-xl text-gray-400 select-none font-mono text-left"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t.company}</label>
                <div className="relative">
                  <Building className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    disabled={!isEditing}
                    placeholder={lang === "en" ? "e.g. Tehran Security Mall" : "مثال: مبل یافت‌آباد"}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full text-xs pr-10 pl-3 py-3 bg-gray-50/50 disabled:bg-gray-100/50 dark:bg-slate-950 dark:disabled:bg-slate-950/40 border border-gray-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-slate-200 transition-all"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t.address}</label>
              <div className="relative">
                <MapPin className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  disabled={!isEditing}
                  placeholder={lang === "en" ? "Tehran, Shariati St, No 120" : "تهران، خیابان شریعتی، بالاتر از ظفر، پلاک ۱۲۰"}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full text-xs pr-10 pl-3 py-3 bg-gray-50/50 disabled:bg-gray-100/50 dark:bg-slate-950 dark:disabled:bg-slate-950/40 border border-gray-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-slate-200 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">{t.preferredTime}</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={!isEditing}
                  onClick={() => setPreferredTime("any")}
                  className={`py-2 px-3 border rounded-xl text-xs font-bold transition-all ${
                    preferredTime === "any" 
                      ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400" 
                      : "border-gray-200 dark:border-slate-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {t.noPreference}
                </button>
                <button
                  type="button"
                  disabled={!isEditing}
                  onClick={() => setPreferredTime("morning")}
                  className={`py-2 px-3 border rounded-xl text-xs font-bold transition-all ${
                    preferredTime === "morning" 
                      ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400" 
                      : "border-gray-200 dark:border-slate-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {t.morning}
                </button>
                <button
                  type="button"
                  disabled={!isEditing}
                  onClick={() => setPreferredTime("evening")}
                  className={`py-2 px-3 border rounded-xl text-xs font-bold transition-all ${
                    preferredTime === "evening" 
                      ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400" 
                      : "border-gray-200 dark:border-slate-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {t.evening}
                </button>
              </div>
            </div>

            {isEditing && (
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {isSaving ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>{t.saveChanges}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-5 py-3 border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <X className="w-4 h-4" />
                  <span>{t.cancel}</span>
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Info Column (History and Security summary) */}
        <div className="space-y-6">
          
          {/* History Statistics Card */}
          <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-gray-100 dark:border-slate-800/80">
            <h4 className="text-xs font-bold text-gray-800 dark:text-slate-300 mb-3 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-emerald-500" />
              <span>{t.statistics}</span>
            </h4>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-3 rounded-lg">
                <span className="block text-xs font-extrabold text-gray-900 dark:text-slate-100 text-lg">
                  {totalCount}
                </span>
                <span className="text-[10px] text-gray-400 mt-1 block">
                  {t.totalTickets}
                </span>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-3 rounded-lg">
                <span className="block text-xs font-extrabold text-slate-500 text-lg">
                  {pendingCount}
                </span>
                <span className="text-[10px] text-gray-400 mt-1 block">
                  {t.pendingTickets}
                </span>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-3 rounded-lg">
                <span className="block text-xs font-extrabold text-amber-500 text-lg">
                  {activeCount}
                </span>
                <span className="text-[10px] text-gray-400 mt-1 block">
                  {t.activeTickets}
                </span>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-3 rounded-lg">
                <span className="block text-xs font-extrabold text-emerald-500 text-lg">
                  {resolvedCount}
                </span>
                <span className="text-[10px] text-gray-400 mt-1 block">
                  {t.resolvedTickets}
                </span>
              </div>
            </div>
          </div>

          {/* Security & Isolation Callout */}
          <div className="bg-emerald-500/5 dark:bg-emerald-500/2 border border-emerald-500/10 p-4 rounded-xl text-right leading-relaxed">
            <h5 className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1.5">
              <Shield className="w-4 h-4 text-emerald-500" />
              <span>{t.securityBadge}</span>
            </h5>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-normal">
              {t.securityDesc}
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
