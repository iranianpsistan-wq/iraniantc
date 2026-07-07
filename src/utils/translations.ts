export interface TranslationDict {
  title: string;
  subtitle: string;
  heroDesc: string;
  cctvTitle: string;
  cctvDesc: string;
  alarmTitle: string;
  alarmDesc: string;
  registerBtn: string;
  loginBtn: string;
  logoutBtn: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  submitRequest: string;
  deviceType: string;
  brandModel: string;
  issueTitle: string;
  description: string;
  severity: string;
  location: string;
  createTicketBtn: string;
  myTickets: string;
  noTickets: string;
  status: string;
  pending: string;
  inProgress: string;
  resolved: string;
  low: string;
  medium: string;
  high: string;
  critical: string;
  managerPanel: string;
  clientDashboard: string;
  allTickets: string;
  details: string;
  chat: string;
  send: string;
  updateStatus: string;
  settings: string;
  mobileAlerts: string;
  aiSuggestions: string;
  askAiHelp: string;
  aiHelpTitle: string;
  backToHome: string;
  saveSettings: string;
  telegramToken: string;
  telegramChatId: string;
  discordWebhook: string;
  downloadApp: string;
  downloadTitle: string;
  downloadSubtitle: string;
  androidApp: string;
  windowsApp: string;
  linuxApp: string;
  clickToDownload: string;
  downloadSuccess: string;
}

export const translations: { en: TranslationDict; fa: TranslationDict } = {
  en: {
    title: "Iranian Engineering Technology",
    subtitle: "Premium Support & Repair for CCTV Cameras & Burglar Alarms",
    heroDesc: "Your trusted partner for electronic security systems in Iran. We offer professional diagnosis, emergency repairs, and smart maintenance with instant manager notifications and AI-assisted troubleshooting.",
    cctvTitle: "CCTV Camera Support",
    cctvDesc: "Diagnostics, blind-spot correction, NVR/DVR setup, cabling, lens replacement, and network integration.",
    alarmTitle: "Burglar Alarm Systems",
    alarmDesc: "Sensor calibration, battery replacement, central control troubleshooting, wireless siren pairing, and keyfob configuration.",
    registerBtn: "Register Support Account",
    loginBtn: "Access Portal",
    logoutBtn: "Log Out",
    fullName: "Full Name",
    email: "Email Address",
    phone: "Mobile Phone Number",
    password: "Password (Min. 6 chars)",
    address: "Repair Site Address",
    submitRequest: "Register Support Ticket",
    deviceType: "Device Category",
    brandModel: "Brand / Model",
    issueTitle: "Problem Summary",
    description: "Detailed Problem Description",
    severity: "Urgency Level",
    location: "Repair Address & Location",
    createTicketBtn: "Register Ticket",
    myTickets: "My Active Tickets",
    noTickets: "You have no active repair requests. Click above to submit one.",
    status: "Status",
    pending: "Pending Assignment",
    inProgress: "Technician In-Progress",
    resolved: "Repaired & Resolved",
    low: "Routine Maintenance",
    medium: "Standard Repair",
    high: "Urgent Failure",
    critical: "Security Compromised",
    managerPanel: "Manager Command Center",
    clientDashboard: "Customer Support Portal",
    allTickets: "All Customer Repair Requests",
    details: "Case Details",
    chat: "Direct Messaging with Manager",
    send: "Send Message",
    updateStatus: "Update Ticket Status",
    settings: "Notification Integrations",
    mobileAlerts: "Mobile Alarm Alerts",
    aiSuggestions: "Gemini AI Tech Diagnostics",
    askAiHelp: "Ask Gemini for Instant Diagnostics",
    aiHelpTitle: "Gemini Technician Recommendation",
    backToHome: "Return to Main Page",
    saveSettings: "Save Settings",
    telegramToken: "Telegram Bot Token",
    telegramChatId: "Telegram Chat ID",
    discordWebhook: "Discord Webhook URL",
    downloadApp: "Download App",
    downloadTitle: "Download Support Client App",
    downloadSubtitle: "Install our specialized application on your mobile or desktop device to receive push-notification emergency alerts and monitor alarms instantly.",
    androidApp: "Android Application (.APK)",
    windowsApp: "Windows Client (.EXE)",
    linuxApp: "Linux Package (.DEB)",
    clickToDownload: "Click to Download",
    downloadSuccess: "Download started successfully!",
  },
  fa: {
    title: "فناوری مهندسی ایرانیان",
    subtitle: "پشتیبانی و تعمیر تخصصی دوربین مداربسته و دزدگیر اماکن",
    heroDesc: "شریک مطمئن شما در سیستم‌های امنیتی الکترونیکی در ایران. تشخیص حرفه‌ای عیب، تعمیرات اضطراری، پشتیبانی هوشمند با اطلاع‌رسانی پیامکی و تلگرامی به مدیریت و عیب‌یابی آنی هوش مصنوعی.",
    cctvTitle: "پشتیبانی دوربین مداربسته",
    cctvDesc: "عیب‌یابی سخت‌افزار، برطرف کردن نقاط کور، تنظیم دستگاه NVR/DVR، سیم‌کشی تخصصی و انتقال تصویر روی موبایل.",
    alarmTitle: "سیستم دزدگیر اماکن",
    alarmDesc: "کالیبراسیون چشمی‌ها، تعویض باتری بک‌آپ، عیب‌یابی پنل مرکزی، جفت‌سازی آژیرهای بی‌سیم و برنامه‌ریزی دتکتورها.",
    registerBtn: "ثبت‌نام حساب مشتریان",
    loginBtn: "ورود به پورتال پشتیبانی",
    logoutBtn: "خروج از حساب",
    fullName: "نام و نام خانوادگی",
    email: "آدرس ایمیل",
    phone: "شماره تلفن همراه",
    password: "رمز عبور (حداقل ۶ کاراکتر)",
    address: "آدرس دقیق محل تعمیر",
    submitRequest: "ثبت تیکت درخواست تعمیرات",
    deviceType: "دسته بندی تجهیزات",
    brandModel: "برند / مدل دستگاه",
    issueTitle: "موضوع مشکل",
    description: "شرح کامل خرابی و مشکل",
    severity: "سطح اضطرار",
    location: "آدرس محل نصب و اعزام نیرو",
    createTicketBtn: "ثبت نهایی تیکت پشتیبانی",
    myTickets: "تیکت‌های فعال من",
    noTickets: "شما هیچ درخواست تعمیر فعالی ندارید. برای ارسال تیکت جدید دکمه بالا را کلیک کنید.",
    status: "وضعیت",
    pending: "در انتظار بررسی مدیریت",
    inProgress: "تکنسین در حال عیب‌یابی",
    resolved: "تعمیر شده و خاتمه یافته",
    low: "سرویس دوره‌ای",
    medium: "تعمیرات استاندارد",
    high: "خرابی اضطراری",
    critical: "قطع کامل سیستم امنیتی",
    managerPanel: "پنل فرماندهی مدیریت",
    clientDashboard: "پورتال پشتیبانی مشتریان",
    allTickets: "همه درخواست‌های تعمیر مشتریان",
    details: "جزئیات پرونده",
    chat: "گفتگوی مستقیم با مدیریت",
    send: "ارسال پیام",
    updateStatus: "تغییر وضعیت تیکت",
    settings: "تنظیمات اطلاع‌رسانی مدیریت",
    mobileAlerts: "سیستم هشداردهی موبایل مدیریت",
    aiSuggestions: "تشخیص عیب با هوش مصنوعی (Gemini)",
    askAiHelp: "دریافت عیب‌یابی آنی هوشمند",
    aiHelpTitle: "توصیه فنی مهندسی هوش مصنوعی",
    backToHome: "بازگشت به صفحه اصلی",
    saveSettings: "ذخیره تنظیمات سیستم",
    telegramToken: "توکن ربات تلگرام مدیریت",
    telegramChatId: "شناسه چت تلگرام (Chat ID)",
    discordWebhook: "لینک وب‌هوک دیسکورد",
    downloadApp: "دانلود نرم‌افزار",
    downloadTitle: "دانلود نرم‌افزار پورتال پشتیبانی",
    downloadSubtitle: "با نصب برنامه اختصاصی ما روی موبایل یا دسکتاپ، هشدارهای اضطراری دزدگیر و گزارش دوربین‌ها را سریع‌تر دریافت کنید.",
    androidApp: "نسخه اندروید (.APK)",
    windowsApp: "نسخه ویندوز دسکتاپ (.EXE)",
    linuxApp: "نسخه لینوکس (.DEB)",
    clickToDownload: "کلیک برای دانلود مستقیم",
    downloadSuccess: "دانلود با موفقیت آغاز شد!",
  }
};
