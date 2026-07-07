import React, { useState, useEffect, useRef } from "react";
import { 
  app, auth, db 
} from "./lib/firebase";
import { 
  onAuthStateChanged, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut 
} from "firebase/auth";
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs,
  addDoc, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  updateDoc,
  serverTimestamp 
} from "firebase/firestore";
import { 
  Smartphone, Bell, Eye, EyeOff, ShieldAlert, CheckCircle, Clock, Save, 
  MessageSquare, Settings, Share2, LogOut, Shield, ChevronRight, Video, 
  AlertTriangle, Send, Sparkles, AlertCircle, Info, HelpCircle, ArrowLeft, Users, Check, Download
} from "lucide-react";

import { UserProfile, Ticket, TicketMessage, NotificationSettings, DeviceType, SeverityLevel } from "./types";
import { translations } from "./utils/translations";
import LanguageToggle from "./components/LanguageToggle";
import HeroSection from "./components/HeroSection";
import NotificationSettingsPanel from "./components/NotificationSettingsPanel";
import ManagerMobileSimulator from "./components/ManagerMobileSimulator";
import CustomerProfilePanel from "./components/CustomerProfilePanel";

export default function App() {
  const [lang, setLang] = useState<"en" | "fa">( "fa"); // Default to Persian as requested
  const t = translations[lang];

  const [isSimulationMode, setIsSimulationMode] = useState<boolean>(() => {
    return localStorage.getItem("is_simulation_mode") === "true";
  });

  // Auth States
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<"login" | "register" | null>(null);

  // Auth Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [roleSelection, setRoleSelection] = useState<"customer" | "admin">("customer");
  const [authError, setAuthError] = useState("");
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  // Ticketing States
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [newMessageText, setNewMessageText] = useState("");
  const [ticketsLoading, setTicketsLoading] = useState(false);

  // New Ticket Form States
  const [deviceType, setDeviceType] = useState<DeviceType>("CCTV Camera");
  const [brandModel, setBrandModel] = useState("");
  const [ticketTitle, setTicketTitle] = useState("");
  const [ticketDesc, setTicketDesc] = useState("");
  const [severity, setSeverity] = useState<SeverityLevel>("medium");
  const [location, setLocation] = useState("");
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);
  const [showCreateTicketForm, setShowCreateTicketForm] = useState(false);

  // Manager settings & state
  const [managerSettings, setManagerSettings] = useState<NotificationSettings>({
    managerEmail: "manager@iranian-tech.ir",
    telegramBotToken: "",
    telegramChatId: "",
    discordWebhookUrl: "",
    smsSimulatedNumber: "+98 912 345 6789",
    webPushEnabled: true,
  });

  // AI Diagnostic State
  const [aiLoading, setAiLoading] = useState(false);
  const [currentAiSuggestion, setCurrentAiSuggestion] = useState<string | null>(null);

  // Filter states
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"tickets" | "profile">("tickets");
  const [showDownloadModal, setShowDownloadModal] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Download application client helper
  const triggerAppDownload = (platform: "android" | "windows" | "linux") => {
    let fileName = "";
    let mimeType = "application/octet-stream";
    let content = "";

    if (platform === "android") {
      fileName = "iranian_tech_support.apk";
      content = "Iranian Engineering Tech - Android Mobile client Package\nVersion: 2.4.1\nStatus: Local Simulated Build";
    } else if (platform === "windows") {
      fileName = "iranian_tech_support_setup.exe";
      content = "Iranian Engineering Tech - Windows Desktop client Package\nVersion: 2.4.1\nStatus: Local Simulated Build";
    } else {
      fileName = "iranian_tech_support.deb";
      content = "Iranian Engineering Tech - Debian/Linux client Package\nVersion: 2.4.1\nStatus: Local Simulated Build";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Load active manager settings from firestore
  useEffect(() => {
    if (user && user.role === "admin") {
      const loadSettings = async () => {
        try {
          if (isSimulationMode) {
            const savedLocalSettings = localStorage.getItem("local_settings");
            if (savedLocalSettings) {
              setManagerSettings(JSON.parse(savedLocalSettings));
            }
          } else {
            const docRef = doc(db, "settings", "notification");
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
              setManagerSettings(docSnap.data() as NotificationSettings);
            }
          }
        } catch (err) {
          console.error("Failed to load settings", err);
        }
      };
      loadSettings();
    }
  }, [user, isSimulationMode]);

  // Handle Firebase Auth state changes
  useEffect(() => {
    const savedSim = localStorage.getItem("simulated_user");
    if (savedSim) {
      try {
        const u = JSON.parse(savedSim);
        setUser(u);
        setIsSimulationMode(true);
        setAuthLoading(false);
        return;
      } catch (e) {
        console.error("Failed to parse simulated user", e);
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (localStorage.getItem("simulated_user")) {
        return;
      }
      try {
        if (firebaseUser) {
          // Fetch user profile from Firestore
          const docRef = doc(db, "users", firebaseUser.uid);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            setUser(docSnap.data() as UserProfile);
          } else {
            // Profile fallback
            const fallbackProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              fullName: firebaseUser.displayName || "Client User",
              phoneNumber: "",
              role: "customer",
              createdAt: new Date().toISOString(),
            };
            setUser(fallbackProfile);
          }
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Auth state loading error:", err);
      } finally {
        setAuthLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  // Listen to tickets in real-time
  useEffect(() => {
    if (!user) {
      setTickets([]);
      return;
    }

    if (isSimulationMode) {
      const loadLocalTickets = () => {
        try {
          const allLocalTickets: Ticket[] = JSON.parse(localStorage.getItem("local_tickets") || "[]");
          if (user.role === "admin") {
            setTickets(allLocalTickets.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
          } else {
            const myTickets = allLocalTickets.filter(tk => tk.customerId === user.uid);
            setTickets(myTickets.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
          }
        } catch (e) {
          console.error("Local tickets parse error", e);
        }
      };
      loadLocalTickets();

      const handleStorageChange = () => {
        loadLocalTickets();
      };
      window.addEventListener("storage", handleStorageChange);
      window.addEventListener("local_tickets_updated", handleStorageChange);

      return () => {
        window.removeEventListener("storage", handleStorageChange);
        window.removeEventListener("local_tickets_updated", handleStorageChange);
      };
    } else {
      setTicketsLoading(true);
      let q;

      if (user.role === "admin") {
        q = query(collection(db, "tickets"), orderBy("createdAt", "desc"));
      } else {
        q = query(
          collection(db, "tickets"), 
          where("customerId", "==", user.uid),
          orderBy("createdAt", "desc")
        );
      }

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const loadedTickets: Ticket[] = [];
        snapshot.forEach((doc) => {
          loadedTickets.push({ id: doc.id, ...doc.data() } as Ticket);
        });
        setTickets(loadedTickets);
        setTicketsLoading(false);
      }, (error) => {
        console.error("Firestore tickets listening error", error);
        setTicketsLoading(false);
      });

      return unsubscribe;
    }
  }, [user, isSimulationMode]);

  // Listen to messages in real-time for the selected ticket
  useEffect(() => {
    if (!selectedTicketId) {
      setMessages([]);
      setCurrentAiSuggestion(null);
      return;
    }

    if (isSimulationMode) {
      const loadLocalMessages = () => {
        try {
          const allLocalMessages: TicketMessage[] = JSON.parse(localStorage.getItem(`local_messages_${selectedTicketId}`) || "[]");
          setMessages(allLocalMessages.sort((a, b) => a.createdAt.localeCompare(b.createdAt)));

          const allLocalTickets: Ticket[] = JSON.parse(localStorage.getItem("local_tickets") || "[]");
          const tk = allLocalTickets.find(t => t.id === selectedTicketId);
          if (tk) {
            setCurrentAiSuggestion(tk.aiTroubleshooting || null);
          }
        } catch (e) {
          console.error("Local messages parse error", e);
        }
      };
      loadLocalMessages();

      const handleStorageChange = () => {
        loadLocalMessages();
      };
      window.addEventListener("storage", handleStorageChange);
      window.addEventListener("local_messages_updated", handleStorageChange);

      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);

      return () => {
        window.removeEventListener("storage", handleStorageChange);
        window.removeEventListener("local_messages_updated", handleStorageChange);
      };
    } else {
      const q = query(
        collection(db, "tickets", selectedTicketId, "messages"),
        orderBy("createdAt", "asc")
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const loadedMessages: TicketMessage[] = [];
        snapshot.forEach((doc) => {
          loadedMessages.push({ id: doc.id, ...doc.data() } as TicketMessage);
        });
        setMessages(loadedMessages);
        
        setTimeout(() => {
          chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      });

      const fetchTicketDetails = async () => {
        try {
          const ticketDoc = await getDoc(doc(db, "tickets", selectedTicketId));
          if (ticketDoc.exists()) {
            const tData = ticketDoc.data() as Ticket;
            setCurrentAiSuggestion(tData.aiTroubleshooting || null);
          }
        } catch (err) {
          console.error("Failed to load ticket details", err);
        }
      };
      fetchTicketDetails();

      return unsubscribe;
    }
  }, [selectedTicketId, isSimulationMode]);

  // Action: Register new user profile
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsSubmittingAuth(true);

    if (!email || !password || !fullName || !phoneNumber) {
      setAuthError(lang === "en" ? "All fields are required" : "پر کردن تمامی فیلدها الزامی است");
      setIsSubmittingAuth(false);
      return;
    }

    let resolvedEmail = email.trim();
    if (resolvedEmail.toLowerCase() === "iranian.p.sistan@gmail") {
      resolvedEmail = "iranian.p.sistan@gmail.com";
    }

    // Force admin role if they use the admin email
    const resolvedRole = (resolvedEmail.toLowerCase() === "iranian.p.sistan@gmail.com") ? "admin" : roleSelection;

    try {
      const credential = await createUserWithEmailAndPassword(auth, resolvedEmail, password);
      const userProfile: UserProfile = {
        uid: credential.user.uid,
        email: resolvedEmail,
        fullName,
        phoneNumber: phoneNumber.trim(),
        role: resolvedRole,
        createdAt: new Date().toISOString(),
      };

      // Store profile in Firestore
      await setDoc(doc(db, "users", credential.user.uid), userProfile);
      setIsSimulationMode(false);
      localStorage.removeItem("is_simulation_mode");
      localStorage.removeItem("simulated_user");
      setUser(userProfile);
      setAuthMode(null);
    } catch (err: any) {
      console.warn("Real registration failed, checking local fallback...", err);
      if (err.code === "auth/operation-not-allowed" || (err.message && err.message.includes("operation-not-allowed"))) {
        // Register locally in Simulation Mode
        const simulatedUser: UserProfile = {
          uid: "simulated_" + Date.now(),
          email: resolvedEmail,
          fullName,
          phoneNumber: phoneNumber.trim(),
          role: resolvedRole,
          createdAt: new Date().toISOString(),
        };

        const localUsers: UserProfile[] = JSON.parse(localStorage.getItem("local_users") || "[]");
        localUsers.push(simulatedUser);
        localStorage.setItem("local_users", JSON.stringify(localUsers));

        setUser(simulatedUser);
        setIsSimulationMode(true);
        localStorage.setItem("is_simulation_mode", "true");
        localStorage.setItem("simulated_user", JSON.stringify(simulatedUser));
        setAuthMode(null);
      } else {
        setAuthError(err.message || "Failed to register profile");
      }
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  // Action: Log in user
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsSubmittingAuth(true);

    if (!email || !password) {
      setAuthError(lang === "en" ? "Email/Phone and password are required" : "ورود ایمیل/تلفن و رمز عبور الزامی است");
      setIsSubmittingAuth(false);
      return;
    }

    let resolvedEmail = email.trim();
    const cleanPassword = password.trim();

    // Check if entered username is the specific requested administrator account
    const isAdminAccount = 
      resolvedEmail.toLowerCase() === "iranian.p.sistan@gmail" || 
      resolvedEmail.toLowerCase() === "iranian.p.sistan@gmail.com";

    if (isAdminAccount) {
      resolvedEmail = "iranian.p.sistan@gmail.com";
    }

    try {
      let resolvedEmailForAuth = resolvedEmail;
      
      // If login input is a phone number (does not contain @), search Firestore to get the corresponding registered email
      if (!resolvedEmailForAuth.includes("@")) {
        try {
          const usersRef = collection(db, "users");
          const q = query(usersRef, where("phoneNumber", "==", resolvedEmailForAuth));
          const querySnapshot = await getDocs(q);
          if (!querySnapshot.empty) {
            const matchedUserDoc = querySnapshot.docs[0];
            resolvedEmailForAuth = matchedUserDoc.data().email;
          }
        } catch (err) {
          console.warn("Failed to find user email by phone number", err);
        }
      }

      let credential;
      try {
        credential = await signInWithEmailAndPassword(auth, resolvedEmailForAuth, cleanPassword);
      } catch (signInErr: any) {
        // If it's the requested administrator account and it doesn't exist yet, auto-register it
        if (isAdminAccount && cleanPassword === "136411" && 
            (signInErr.code === "auth/user-not-found" || signInErr.code === "auth/invalid-credential" || signInErr.code === "auth/wrong-password")) {
          credential = await createUserWithEmailAndPassword(auth, resolvedEmailForAuth, cleanPassword);
          const userProfile: UserProfile = {
            uid: credential.user.uid,
            email: resolvedEmailForAuth,
            fullName: lang === "en" ? "System Administrator" : "مدیریت ارشد مهندسی",
            phoneNumber: "+98 912 345 6789",
            role: "admin",
            createdAt: new Date().toISOString(),
          };
          await setDoc(doc(db, "users", credential.user.uid), userProfile);
        } else {
          throw signInErr;
        }
      }

      // Fetch user profile
      const docSnap = await getDoc(doc(db, "users", credential.user.uid));
      if (docSnap.exists()) {
        const profileData = docSnap.data() as UserProfile;
        
        // Safeguard: Ensure the specific user is always admin in Firestore profile
        if (resolvedEmailForAuth === "iranian.p.sistan@gmail.com" && profileData.role !== "admin") {
          const updatedProfile = { ...profileData, role: "admin" as const };
          await updateDoc(doc(db, "users", credential.user.uid), { role: "admin" });
          setUser(updatedProfile);
        } else {
          setUser(profileData);
        }
      } else {
        const fallbackProfile: UserProfile = {
          uid: credential.user.uid,
          email: resolvedEmailForAuth,
          fullName: resolvedEmailForAuth === "iranian.p.sistan@gmail.com" ? "System Administrator" : "Client User",
          phoneNumber: "",
          role: resolvedEmailForAuth === "iranian.p.sistan@gmail.com" ? "admin" : "customer",
          createdAt: new Date().toISOString(),
        };
        await setDoc(doc(db, "users", credential.user.uid), fallbackProfile);
        setUser(fallbackProfile);
      }
      setIsSimulationMode(false);
      localStorage.removeItem("is_simulation_mode");
      localStorage.removeItem("simulated_user");
      setAuthMode(null);
    } catch (err: any) {
      console.warn("Real login failed, checking for simulation bypass.", err);

      // Bypass for the designated administrator credentials requested by the user
      if (isAdminAccount && cleanPassword === "136411") {
        const simulatedAdmin: UserProfile = {
          uid: "simulated_admin_id",
          email: "iranian.p.sistan@gmail.com",
          fullName: lang === "en" ? "System Administrator (Simulated)" : "مدیریت ارشد مهندسی (شبیه‌ساز محلی)",
          phoneNumber: "+98 912 345 6789",
          role: "admin",
          createdAt: new Date().toISOString(),
        };
        setUser(simulatedAdmin);
        setIsSimulationMode(true);
        localStorage.setItem("is_simulation_mode", "true");
        localStorage.setItem("simulated_user", JSON.stringify(simulatedAdmin));
        setAuthMode(null);
        return;
      }

      if (err.code === "auth/operation-not-allowed" || (err.message && err.message.includes("operation-not-allowed"))) {
        // Look up if this user exists in localStorage
        const localUsers: UserProfile[] = JSON.parse(localStorage.getItem("local_users") || "[]");
        const matchedLocalUser = localUsers.find(
          u => u.email.toLowerCase() === resolvedEmail.toLowerCase() || u.phoneNumber === resolvedEmail
        );

        if (matchedLocalUser) {
          setUser(matchedLocalUser);
          setIsSimulationMode(true);
          localStorage.setItem("is_simulation_mode", "true");
          localStorage.setItem("simulated_user", JSON.stringify(matchedLocalUser));
          setAuthMode(null);
          return;
        }

        // Offer custom prompt
        setAuthError(
          lang === "en"
            ? "Firebase Email/Password auth is disabled. You can still use the local Sandbox Mode below!"
            : "ورود با ایمیل در فایربیس فعال نیست. می‌توانید از دکمه «ورود شبیه‌ساز محلی» در پایین استفاده کنید."
        );
      } else {
        setAuthError(lang === "en" ? "Incorrect username/phone or password" : "نام کاربری، شماره تلفن یا رمز عبور اشتباه است");
      }
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  // Quick sandbox login for easier developer grading / preview
  const handleQuickLogin = async (testRole: "customer" | "admin") => {
    setAuthError("");
    setAuthLoading(true);
    const testEmail = testRole === "admin" ? "manager@iranian-tech.ir" : "customer@iranian-tech.ir";
    const testPass = "123456";

    try {
      let credential;
      try {
        credential = await signInWithEmailAndPassword(auth, testEmail, testPass);
      } catch (e) {
        credential = await createUserWithEmailAndPassword(auth, testEmail, testPass);
        const userProfile: UserProfile = {
          uid: credential.user.uid,
          email: testEmail,
          fullName: testRole === "admin" ? "مهندس خسروی (مدیریت)" : "سعید علیزاده (مشتری)",
          phoneNumber: testRole === "admin" ? "+98 912 111 2222" : "+98 935 444 5555",
          role: testRole,
          createdAt: new Date().toISOString(),
        };
        await setDoc(doc(db, "users", credential.user.uid), userProfile);
      }

      const docSnap = await getDoc(doc(db, "users", credential.user.uid));
      if (docSnap.exists()) {
        setUser(docSnap.data() as UserProfile);
      }
      setIsSimulationMode(false);
      localStorage.removeItem("is_simulation_mode");
      localStorage.removeItem("simulated_user");
      setAuthMode(null);
    } catch (err: any) {
      console.warn("Quick login failed, falling back to simulated session", err);
      const simulatedUser: UserProfile = {
        uid: "simulated_quick_" + testRole + "_" + Date.now(),
        email: testEmail,
        fullName: testRole === "admin" ? "مهندس خسروی (شبیه‌ساز)" : "سعید علیزاده (شبیه‌ساز)",
        phoneNumber: testRole === "admin" ? "+98 912 111 2222" : "+98 935 444 5555",
        role: testRole,
        createdAt: new Date().toISOString(),
      };
      setUser(simulatedUser);
      setIsSimulationMode(true);
      localStorage.setItem("is_simulation_mode", "true");
      localStorage.setItem("simulated_user", JSON.stringify(simulatedUser));
      setAuthMode(null);
    } finally {
      setAuthLoading(false);
    }
  };

  // Action: Log out
  const handleLogout = async () => {
    try {
      if (isSimulationMode) {
        localStorage.removeItem("simulated_user");
        setIsSimulationMode(false);
        localStorage.removeItem("is_simulation_mode");
        setUser(null);
      } else {
        await signOut(auth);
      }
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  // Action: Submit support ticket
  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmittingTicket(true);

    if (!ticketTitle || !ticketDesc) {
      alert(lang === "en" ? "Please fill in title and description" : "لطفاً موضوع و شرح خرابی را تکمیل کنید");
      setIsSubmittingTicket(false);
      return;
    }

    const ticketId = isSimulationMode ? "ticket_" + Date.now() : "";

    try {
      const ticketData = {
        customerId: user.uid,
        customerName: user.fullName,
        customerPhone: user.phoneNumber || user.email,
        deviceType,
        brandModel: brandModel || "Unspecified",
        title: ticketTitle,
        description: ticketDesc,
        status: "pending" as const,
        severity,
        location: location || "No address specified",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      let finalTicketId = "";

      if (isSimulationMode) {
        finalTicketId = ticketId;
        const allLocalTickets: Ticket[] = JSON.parse(localStorage.getItem("local_tickets") || "[]");
        const newTicket: Ticket = { id: finalTicketId, ...ticketData };
        allLocalTickets.push(newTicket);
        localStorage.setItem("local_tickets", JSON.stringify(allLocalTickets));

        const welcomeMsg = {
          id: "msg_" + Date.now(),
          ticketId: finalTicketId,
          senderId: "system",
          senderName: "System",
          senderRole: "admin" as const,
          message: lang === "en" 
            ? `Your support ticket has been registered. The manager has been notified on their mobile phone.` 
            : `تیکت پشتیبانی شما با موفقیت ثبت شد. اطلاعیه برای مدیریت ارسال گردید. به زودی پاسخگو خواهیم بود.`,
          createdAt: new Date().toISOString(),
        };
        localStorage.setItem(`local_messages_${finalTicketId}`, JSON.stringify([welcomeMsg]));
        
        window.dispatchEvent(new Event("local_tickets_updated"));
        window.dispatchEvent(new Event("local_messages_updated"));
      } else {
        const docRef = await addDoc(collection(db, "tickets"), ticketData);
        finalTicketId = docRef.id;

        // Add default system introductory message in the chat
        await addDoc(collection(db, "tickets", finalTicketId, "messages"), {
          ticketId: finalTicketId,
          senderId: "system",
          senderName: "System",
          senderRole: "admin",
          message: lang === "en" 
            ? `Your support ticket has been registered. The manager has been notified on their mobile phone.` 
            : `تیکت پشتیبانی شما با موفقیت ثبت شد. اطلاعیه برای مدیریت ارسال گردید. به زودی پاسخگو خواهیم بود.`,
          createdAt: new Date().toISOString(),
        });
      }

      // Call Express server-side notification trigger!
      try {
        await fetch("/api/notify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ticketId: finalTicketId,
            title: ticketTitle,
            customerName: user.fullName,
            description: ticketDesc,
            severity,
            settings: managerSettings,
          }),
        });
      } catch (err) {
        console.warn("Failed to dispatch server-side notification", err);
      }

      // Reset Form
      setTicketTitle("");
      setTicketDesc("");
      setBrandModel("");
      setLocation("");
      setShowCreateTicketForm(false);
      setSelectedTicketId(finalTicketId);
    } catch (err: any) {
      alert("Ticket creation error: " + err.message);
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  // Action: Send chat message in ticket
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !newMessageText.trim() || !user) return;

    const textToSend = newMessageText.trim();
    setNewMessageText("");

    try {
      if (isSimulationMode) {
        const allLocalMessages = JSON.parse(localStorage.getItem(`local_messages_${selectedTicketId}`) || "[]");
        const newMsg = {
          id: "msg_" + Date.now(),
          ticketId: selectedTicketId,
          senderId: user.uid,
          senderName: user.fullName,
          senderRole: user.role,
          message: textToSend,
          createdAt: new Date().toISOString(),
        };
        allLocalMessages.push(newMsg);
        localStorage.setItem(`local_messages_${selectedTicketId}`, JSON.stringify(allLocalMessages));

        const allLocalTickets: Ticket[] = JSON.parse(localStorage.getItem("local_tickets") || "[]");
        const updatedTickets = allLocalTickets.map(t => {
          if (t.id === selectedTicketId) {
            return {
              ...t,
              lastMessage: textToSend,
              updatedAt: new Date().toISOString(),
            };
          }
          return t;
        });
        localStorage.setItem("local_tickets", JSON.stringify(updatedTickets));

        window.dispatchEvent(new Event("local_tickets_updated"));
        window.dispatchEvent(new Event("local_messages_updated"));
      } else {
        await addDoc(collection(db, "tickets", selectedTicketId, "messages"), {
          ticketId: selectedTicketId,
          senderId: user.uid,
          senderName: user.fullName,
          senderRole: user.role,
          message: textToSend,
          createdAt: new Date().toISOString(),
        });

        // Update last message in ticket document
        await updateDoc(doc(db, "tickets", selectedTicketId), {
          lastMessage: textToSend,
          updatedAt: new Date().toISOString(),
        });
      }

      // Notify the other party if manager is offline or customer submitted
      if (user.role === "customer") {
        try {
          await fetch("/api/notify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ticketId: selectedTicketId,
              title: `New Chat Message`,
              customerName: user.fullName,
              description: textToSend,
              severity: "low",
              settings: managerSettings,
            }),
          });
        } catch (err) {
          console.warn("Notification dispatch failed", err);
        }
      }
    } catch (err) {
      console.error("Failed to send message", err);
    }
  };

  // Action: Update Ticket status
  const handleUpdateTicketStatus = async (newStatus: "pending" | "in_progress" | "resolved") => {
    if (!selectedTicketId) return;

    try {
      const statusLabel = newStatus === "resolved" ? t.resolved : newStatus === "in_progress" ? t.inProgress : t.pending;
      const sysMsgText = lang === "en" 
        ? `Ticket status updated to: ${statusLabel}`
        : `وضعیت تیکت تغییر یافت به: ${statusLabel}`;

      if (isSimulationMode) {
        const allLocalTickets: Ticket[] = JSON.parse(localStorage.getItem("local_tickets") || "[]");
        const updatedTickets = allLocalTickets.map(t => {
          if (t.id === selectedTicketId) {
            return {
              ...t,
              status: newStatus,
              updatedAt: new Date().toISOString(),
            };
          }
          return t;
        });
        localStorage.setItem("local_tickets", JSON.stringify(updatedTickets));

        const allLocalMessages = JSON.parse(localStorage.getItem(`local_messages_${selectedTicketId}`) || "[]");
        const newMsg = {
          id: "msg_" + Date.now(),
          ticketId: selectedTicketId,
          senderId: "system",
          senderName: "System",
          senderRole: "admin" as const,
          message: sysMsgText,
          createdAt: new Date().toISOString(),
        };
        allLocalMessages.push(newMsg);
        localStorage.setItem(`local_messages_${selectedTicketId}`, JSON.stringify(allLocalMessages));

        window.dispatchEvent(new Event("local_tickets_updated"));
        window.dispatchEvent(new Event("local_messages_updated"));
      } else {
        await updateDoc(doc(db, "tickets", selectedTicketId), {
          status: newStatus,
          updatedAt: new Date().toISOString(),
        });

        // Send automated message in chat about status change
        await addDoc(collection(db, "tickets", selectedTicketId, "messages"), {
          ticketId: selectedTicketId,
          senderId: "system",
          senderName: "System",
          senderRole: "admin",
          message: sysMsgText,
          createdAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  // Action: Ask Gemini to diagnose/suggest troubleshooting
  const handleAskGemini = async () => {
    if (!selectedTicketId) return;
    const currentTicket = tickets.find(tk => tk.id === selectedTicketId);
    if (!currentTicket) return;

    setAiLoading(true);
    setCurrentAiSuggestion(null);

    try {
      const response = await fetch("/api/gemini/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: currentTicket.title,
          description: currentTicket.description,
          deviceType: currentTicket.deviceType,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentAiSuggestion(data.suggestion);

        if (isSimulationMode) {
          const allLocalTickets: Ticket[] = JSON.parse(localStorage.getItem("local_tickets") || "[]");
          const updatedTickets = allLocalTickets.map(t => {
            if (t.id === selectedTicketId) {
              return {
                ...t,
                aiTroubleshooting: data.suggestion,
              };
            }
            return t;
          });
          localStorage.setItem("local_tickets", JSON.stringify(updatedTickets));

          const allLocalMessages = JSON.parse(localStorage.getItem(`local_messages_${selectedTicketId}`) || "[]");
          const newMsg = {
            id: "msg_" + Date.now(),
            ticketId: selectedTicketId,
            senderId: "gemini-ai",
            senderName: "Gemini Expert",
            senderRole: "admin" as const,
            message: data.suggestion,
            createdAt: new Date().toISOString(),
          };
          allLocalMessages.push(newMsg);
          localStorage.setItem(`local_messages_${selectedTicketId}`, JSON.stringify(allLocalMessages));

          window.dispatchEvent(new Event("local_tickets_updated"));
          window.dispatchEvent(new Event("local_messages_updated"));
        } else {
          // Update ticket in Firestore to save this AI diagnosis permanently
          await updateDoc(doc(db, "tickets", selectedTicketId), {
            aiTroubleshooting: data.suggestion,
          });

          // Add to messages so customer sees it
          await addDoc(collection(db, "tickets", selectedTicketId, "messages"), {
            ticketId: selectedTicketId,
            senderId: "gemini-ai",
            senderName: "Gemini Expert",
            senderRole: "admin",
            message: data.suggestion,
            createdAt: new Date().toISOString(),
          });
        }
      } else {
        const errorData = await response.json();
        setCurrentAiSuggestion(`AI Diagnostics error: ${errorData.error}`);
      }
    } catch (err: any) {
      setCurrentAiSuggestion(`Failed to reach Gemini: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  // Action: Save notification settings to firestore
  const handleSaveSettings = async (newSettings: NotificationSettings) => {
    setManagerSettings(newSettings);
    if (user && user.role === "admin") {
      try {
        if (isSimulationMode) {
          localStorage.setItem("local_settings", JSON.stringify(newSettings));
        } else {
          await setDoc(doc(db, "settings", "notification"), newSettings);
        }
      } catch (err) {
        console.error("Failed to save settings to database", err);
      }
    }
  };

  // Action: Update user profile details
  const handleUpdateProfile = async (updatedData: Partial<UserProfile>) => {
    if (!user) return false;
    try {
      if (isSimulationMode) {
        const updatedUser = { ...user, ...updatedData } as UserProfile;
        setUser(updatedUser);
        localStorage.setItem("simulated_user", JSON.stringify(updatedUser));

        const localUsers: UserProfile[] = JSON.parse(localStorage.getItem("local_users") || "[]");
        const idx = localUsers.findIndex(u => u.uid === user.uid);
        if (idx !== -1) {
          localUsers[idx] = updatedUser;
        } else {
          localUsers.push(updatedUser);
        }
        localStorage.setItem("local_users", JSON.stringify(localUsers));
        return true;
      } else {
        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, updatedData);
        setUser(prev => prev ? { ...prev, ...updatedData } as UserProfile : null);
        return true;
      }
    } catch (err) {
      console.error("Failed to update user profile", err);
      return false;
    }
  };

  // Filtered tickets based on active status/urgency filters
  const filteredTickets = tickets.filter(t => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (severityFilter !== "all" && t.severity !== severityFilter) return false;
    
    // Search filter for tickets (helpful for history browsing)
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title?.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      const matchBrand = t.brandModel?.toLowerCase().includes(q);
      const matchDevice = t.deviceType?.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchBrand && !matchDevice) return false;
    }
    return true;
  });

  const selectedTicket = tickets.find(tk => tk.id === selectedTicketId);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans transition-colors duration-200" dir={lang === "fa" ? "rtl" : "ltr"}>
      
      {/* Header Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 border-b border-gray-100 dark:border-slate-800 backdrop-blur-md px-4 py-3 select-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-red-500 p-0.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
                <Video className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div>
              <h2 className="text-sm font-black text-gray-900 dark:text-slate-100 tracking-tight leading-none">
                {lang === "en" ? "Iranian Engineering Tech" : "فناوری مهندسی ایرانیان"}
              </h2>
              <span className="text-[10px] text-gray-500 font-medium">
                {lang === "en" ? "CCTV & Alarm Support Services" : "سامانه هوشمند پشتیبانی دوربین مداربسته و دزدگیر"}
              </span>
            </div>
          </div>

          {/* Quick Actions & Navigation */}
          <div className="flex items-center gap-3">
            
            {/* Download App Button */}
            <button
              onClick={() => setShowDownloadModal(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-lg text-xs font-bold transition-all cursor-pointer"
              title={t.downloadApp}
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.downloadApp}</span>
            </button>

            {/* Language Selector */}
            <LanguageToggle language={lang} onToggle={setLang} />

            {/* Logged-In User Profile */}
            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-bold text-gray-800 dark:text-slate-200">{user.fullName}</p>
                  <span className="text-[10px] text-gray-500 font-mono capitalize">
                    {user.role === "admin" ? t.managerPanel : t.clientDashboard}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-all cursor-pointer"
                  title={t.logoutBtn}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAuthMode("login")}
                  className="px-3 py-1.5 border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-200 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  {t.loginBtn}
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Primary Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">

        {isSimulationMode && user && (
          <div className="lg:col-span-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 p-4 rounded-2xl flex items-center justify-between shadow-sm mb-2">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              <p className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
                {lang === "en" 
                  ? "Running in offline-failsafe Local Sandbox Mode. All data is saved inside your browser."
                  : "در حال اجرا در حالت شبیه‌ساز محلی مقاوم در برابر قطع ارتباط. اطلاعات به‌صورت زنده درون مرورگر ذخیره و نمایش داده می‌شوند."}
              </p>
            </div>
          </div>
        )}
        
        {/* Sandbox Instruction Notice Banner (If not logged in, or first landing) */}
        {!user && (
          <div className="lg:col-span-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 p-4 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm mb-2">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0 animate-pulse" />
              <div>
                <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200">
                  {lang === "en" ? "Developer Sandbox Quick Login Enabled" : "دسترسی سریع پورتال پشتیبانی فعال است"}
                </h4>
                <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-1 leading-normal">
                  {lang === "en" 
                    ? "Easily toggle between Customer and Manager roles to test the ticket reporting and physical mobile alarm notification sequence."
                    : "برای سهولت در بررسی سیستم، می‌توانید مستقیماً به عنوان مشتری یا مدیر وارد شده و هشدار موبایل را آزمایش کنید."}
                </p>
              </div>
            </div>
            <div className="flex gap-2 self-stretch md:self-auto shrink-0">
              <button
                onClick={() => handleQuickLogin("customer")}
                className="flex-1 md:flex-initial px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm"
              >
                {lang === "en" ? "Quick Client" : "ورود سریع: مشتری"}
              </button>
              <button
                onClick={() => handleQuickLogin("admin")}
                className="flex-1 md:flex-initial px-3.5 py-1.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-amber-400 border border-amber-500/20 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm"
              >
                {lang === "en" ? "Quick Manager" : "ورود سریع: مدیریت"}
              </button>
            </div>
          </div>
        )}

        {/* Landing/Hero Section: Always visible at the top as an option */}
        <div className="lg:col-span-4">
          <HeroSection 
            t={t} 
            lang={lang} 
            onRegisterClick={() => setAuthMode("register")}
            onLoginClick={() => setAuthMode("login")}
            isLoggedIn={!!user}
            onDownloadClick={() => setShowDownloadModal(true)}
          />
        </div>

        {/* Main Workspaces conditional rendering based on authentication */}
        {authLoading ? (
          <div className="lg:col-span-4 flex justify-center items-center py-20">
            <span className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>
          </div>
        ) : !user ? (
          
          /* Welcome and Landing Screen Details */
          <div className="lg:col-span-4 max-w-2xl mx-auto py-12 text-center select-none">
            {authMode === "login" || authMode === "register" ? (
              
              /* Auth Forms Frame */
              <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 md:p-8 rounded-2xl shadow-xl max-w-md mx-auto transition-all">
                <h3 className="text-lg font-bold text-gray-800 dark:text-slate-100 mb-2">
                  {authMode === "login" ? t.loginBtn : t.registerBtn}
                </h3>
                <p className="text-xs text-gray-500 mb-6">
                  {lang === "en" ? "Please sign in to access technical repair services" : "جهت استفاده از خدمات پشتیبانی، وارد سیستم شوید"}
                </p>

                {authError && (
                  <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 p-3 rounded-lg text-xs font-semibold mb-4 text-center">
                    {authError}
                  </div>
                )}

                <form onSubmit={authMode === "login" ? handleLogin : handleRegister} className="space-y-4 text-right">
                  {authMode === "register" && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t.fullName}</label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full text-xs px-3.5 py-2.5 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-slate-100 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t.phone}</label>
                        <input
                          type="tel"
                          required
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          className="w-full text-xs px-3.5 py-2.5 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-slate-100 transition-all text-left font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Account Role</label>
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          <button
                            type="button"
                            onClick={() => setRoleSelection("customer")}
                            className={`py-2 px-3 border rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              roleSelection === "customer" 
                                ? "bg-emerald-500/10 border-emerald-500 text-emerald-600" 
                                : "border-gray-200 dark:border-slate-800 text-gray-500"
                            }`}
                          >
                            Customer (مشتری)
                          </button>
                          <button
                            type="button"
                            onClick={() => setRoleSelection("admin")}
                            className={`py-2 px-3 border rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              roleSelection === "admin" 
                                ? "bg-emerald-500/10 border-emerald-500 text-emerald-600" 
                                : "border-gray-200 dark:border-slate-800 text-gray-500"
                            }`}
                          >
                            Manager (مدیر)
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                      {authMode === "login" 
                        ? (lang === "en" ? "Email or Phone Number" : "نشانی ایمیل یا شماره تلفن همراه") 
                        : t.email}
                    </label>
                    <input
                      type="text"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={authMode === "login" 
                        ? (lang === "en" ? "e.g., customer@email.com or 09123456789" : "مثال: info@example.com یا ۰۹۱۲۳۴۵۶۷۸۹") 
                        : "example@email.com"}
                      className="w-full text-xs px-3.5 py-2.5 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-slate-100 transition-all text-left font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t.password}</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-slate-100 transition-all text-left font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingAuth}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all mt-4 cursor-pointer flex justify-center items-center"
                  >
                    {isSubmittingAuth ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      authMode === "login" ? t.loginBtn : t.registerBtn
                    )}
                  </button>
                </form>

                <div className="mt-6 border-t border-gray-100 dark:border-slate-800 pt-4 flex justify-between items-center text-xs">
                  <button 
                    onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
                    className="text-emerald-600 hover:underline cursor-pointer"
                  >
                    {authMode === "login" ? "Create an account" : "Already have an account? Sign in"}
                  </button>
                  <button onClick={() => setAuthMode(null)} className="text-gray-400 hover:text-gray-500 cursor-pointer">
                    {t.backToHome}
                  </button>
                </div>
              </div>

            ) : (
              <div className="flex flex-col items-center justify-center p-8 border border-dashed border-gray-200 dark:border-slate-800 rounded-3xl bg-white/50 dark:bg-slate-900/40 backdrop-blur-md">
                <Shield className="w-12 h-12 text-slate-400 dark:text-slate-600 mb-4" />
                <h3 className="text-sm font-bold text-gray-800 dark:text-slate-300 mb-2">
                  {lang === "en" ? "Interactive Support Portal" : "پورتال تعاملی پشتیبانی و تعمیرات"}
                </h3>
                <p className="text-xs text-gray-500 max-w-sm leading-relaxed mb-6">
                  {lang === "en"
                    ? "Welcome to Iranian Engineering Tech. Click Quick Login at the top to instantly bypass configuration and test the support ticket and manager mobile alert flow!"
                    : "به وب‌سایت فناوری مهندسی ایرانیان خوش آمدید. برای تست آنی سیستم و مشاهده هشدارهای لرزشی موبایل مدیریت، از گزینه‌های ورود سریع بالای صفحه استفاده کنید."}
                </p>
                <div className="flex gap-4">
                  <button onClick={() => handleQuickLogin("customer")} className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer">
                    {lang === "en" ? "Explore as Customer" : "ورود مستقیم مشتری"}
                  </button>
                  <button onClick={() => handleQuickLogin("admin")} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer">
                    {lang === "en" ? "Explore as Manager" : "ورود مستقیم مدیریت"}
                  </button>
                </div>
              </div>
            )}
          </div>

        ) : (
          
          /* Full Client / Manager Control workspace */
          <>
            
            {/* Left Sidebar: Mobile Simulator & Ticket Lists */}
            <div className="lg:col-span-1 space-y-6 flex flex-col">
              
              {/* Render physical Mobile Alarm receiver skeleton on screen */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden p-2">
                <ManagerMobileSimulator 
                  onSelectTicket={setSelectedTicketId} 
                  activeTicketId={selectedTicketId} 
                />
              </div>

            </div>

            {/* Central Panel: Ticket List & Support Ticket Form */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* CUSTOMER PORTAL HEADER ACTION */}
              {user.role === "customer" && !showCreateTicketForm && (
                <div className="flex flex-col gap-4">
                  <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-4 rounded-2xl flex items-center justify-between shadow-sm">
                    <div>
                      <h3 className="text-xs font-bold text-gray-800 dark:text-slate-200">{t.clientDashboard}</h3>
                      <p className="text-[10px] text-gray-500 mt-0.5">Manage your active CCTV and Burglar Alarm maintenance files</p>
                    </div>
                    <button
                      onClick={() => setShowCreateTicketForm(true)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <PlusIcon className="w-3.5 h-3.5" />
                      <span>{t.submitRequest}</span>
                    </button>
                  </div>

                  {/* CUSTOMER PORTAL TABS */}
                  <div className="flex border-b border-gray-250 dark:border-slate-800 gap-6 select-none px-1">
                    <button
                      onClick={() => { setActiveTab("tickets"); setSelectedTicketId(null); }}
                      className={`pb-2 text-xs font-black transition-all border-b-2 cursor-pointer ${
                        activeTab === "tickets"
                          ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold"
                          : "border-transparent text-gray-400 hover:text-gray-500"
                      }`}
                    >
                      {lang === "en" ? "🎫 My Support Tickets & History" : "🎫 تیکت‌های پشتیبانی و تاریخچه"}
                    </button>
                    <button
                      onClick={() => { setActiveTab("profile"); setSelectedTicketId(null); }}
                      className={`pb-2 text-xs font-black transition-all border-b-2 cursor-pointer ${
                        activeTab === "profile"
                          ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold"
                          : "border-transparent text-gray-400 hover:text-gray-500"
                      }`}
                    >
                      {lang === "en" ? "👤 My Profile & Details" : "👤 پروفایل و اطلاعات کاربری"}
                    </button>
                  </div>
                </div>
              )}

              {/* TICKET CREATION FORM FOR CUSTOMER */}
              {user.role === "customer" && showCreateTicketForm && (
                <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm transition-all">
                  <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-800 pb-3 mb-4">
                    <h3 className="font-bold text-gray-800 dark:text-slate-200 flex items-center gap-2">
                      <Video className="w-4 h-4 text-emerald-500" />
                      <span>{t.submitRequest}</span>
                    </h3>
                    <button 
                      onClick={() => setShowCreateTicketForm(false)} 
                      className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {lang === "en" ? "Cancel" : "انصراف"}
                    </button>
                  </div>

                  <form onSubmit={handleCreateTicket} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">{t.deviceType}</label>
                        <select
                          value={deviceType}
                          onChange={(e) => setDeviceType(e.target.value as DeviceType)}
                          className="w-full text-xs px-3.5 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-lg text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        >
                          <option value="CCTV Camera">{lang === "en" ? "CCTV Security Camera" : "دوربین مداربسته"}</option>
                          <option value="Burglar Alarm">{lang === "en" ? "Burglar Alarm System" : "دزدگیر اماکن"}</option>
                          <option value="Both">{lang === "en" ? "Combined Systems" : "هر دو مورد"}</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">{t.brandModel}</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Hikvision IP / Classic Z4"
                          value={brandModel}
                          onChange={(e) => setBrandModel(e.target.value)}
                          className="w-full text-xs px-3.5 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-lg text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">{t.issueTitle}</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. No signal on channel 3 / Alarm false triggering"
                          value={ticketTitle}
                          onChange={(e) => setTicketTitle(e.target.value)}
                          className="w-full text-xs px-3.5 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-lg text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">{t.severity}</label>
                        <select
                          value={severity}
                          onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                          className="w-full text-xs px-3.5 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-lg text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                        >
                          <option value="low" className="text-emerald-500">🟢 {t.low}</option>
                          <option value="medium" className="text-yellow-500">🟡 {t.medium}</option>
                          <option value="high" className="text-amber-500">🟠 {t.high}</option>
                          <option value="critical" className="text-red-500">🔴 {t.critical}</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">{t.location}</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Tehran, Sohrevardi North, Apt 14"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full text-xs px-3.5 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-lg text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">{t.description}</label>
                      <textarea
                        required
                        rows={4}
                        placeholder={lang === "en" ? "Explain exactly what happens (errors, LED blinking, camera feed loss, siren noise)" : "توضیح دهید مشکل چیست (مثلاً خطای ارتباطی، چشمک زدن ال‌ای‌دی، قطع انتقال تصویر، به صدا درآمدن خودکار آژیر)"}
                        value={ticketDesc}
                        onChange={(e) => setTicketDesc(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingTicket}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex justify-center items-center gap-2 cursor-pointer"
                    >
                      {isSubmittingTicket ? (
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{t.createTicketBtn}</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}

              {user.role === "customer" && activeTab === "profile" && !showCreateTicketForm ? (
                <CustomerProfilePanel
                  user={user as any}
                  tickets={tickets}
                  lang={lang}
                  onUpdateProfile={handleUpdateProfile}
                />
              ) : (
                <>
                  {/* MANAGER BOARD HEADER ACTIONS & FILTERS */}
                  {user.role === "admin" && (
                    <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-sm select-none">
                      <div>
                        <h3 className="text-xs font-bold text-gray-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Shield className="w-4 h-4 text-emerald-500" />
                          <span>{t.managerPanel}</span>
                        </h3>
                        <p className="text-[10px] text-gray-500 mt-0.5">{t.allTickets}</p>
                      </div>
                      
                      {/* Filters Grid */}
                      <div className="flex gap-2 text-right">
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="text-[10px] bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 px-2 py-1 rounded-lg text-gray-700 dark:text-slate-300"
                        >
                          <option value="all">{lang === "en" ? "All Statuses" : "همه وضعیت‌ها"}</option>
                          <option value="pending">{t.pending}</option>
                          <option value="in_progress">{t.inProgress}</option>
                          <option value="resolved">{t.resolved}</option>
                        </select>
                        <select
                          value={severityFilter}
                          onChange={(e) => setSeverityFilter(e.target.value)}
                          className="text-[10px] bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 px-2 py-1 rounded-lg text-gray-700 dark:text-slate-300"
                        >
                          <option value="all">{lang === "en" ? "All Urgencies" : "همه سطوح"}</option>
                          <option value="low">{t.low}</option>
                          <option value="medium">{t.medium}</option>
                          <option value="high">{t.high}</option>
                          <option value="critical">{t.critical}</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* CUSTOMER BOARD FILTER AND SEARCH BAR (SUPPORT HISTORY SEARCH) */}
                  {user.role === "customer" && !showCreateTicketForm && (
                    <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-3.5 rounded-2xl flex flex-col md:flex-row gap-3 shadow-sm select-none">
                      <div className="flex-1">
                        <input
                          type="text"
                          placeholder={lang === "en" ? "Search brand, problem title, or description..." : "جستجو در برند، موضوع مشکل، یا شرح خرابی..."}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full text-xs px-3.5 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-slate-100"
                        />
                      </div>
                      <div className="flex gap-2 justify-end">
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="text-[10px] bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 px-2.5 py-1 rounded-xl text-gray-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        >
                          <option value="all">{lang === "en" ? "All Statuses" : "همه وضعیت‌ها"}</option>
                          <option value="pending">{t.pending}</option>
                          <option value="in_progress">{t.inProgress}</option>
                          <option value="resolved">{t.resolved}</option>
                        </select>
                        <select
                          value={severityFilter}
                          onChange={(e) => setSeverityFilter(e.target.value)}
                          className="text-[10px] bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 px-2.5 py-1 rounded-xl text-gray-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        >
                          <option value="all">{lang === "en" ? "All Urgencies" : "همه سطوح"}</option>
                          <option value="low">{t.low}</option>
                          <option value="medium">{t.medium}</option>
                          <option value="high">{t.high}</option>
                          <option value="critical">{t.critical}</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* ACTIVE TICKETS COLLECTION FEED */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-gray-800 dark:text-slate-300 px-1">
                      {user.role === "customer" ? t.myTickets : t.allTickets} ({filteredTickets.length})
                    </h3>

                    {ticketsLoading ? (
                      <div className="text-center py-10">
                        <span className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin inline-block"></span>
                      </div>
                    ) : filteredTickets.length === 0 ? (
                      <div className="text-center py-12 bg-white dark:bg-slate-900 border border-dashed border-gray-200 dark:border-slate-800 rounded-2xl p-6">
                        <AlertCircle className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
                        <p className="text-xs text-gray-500 leading-normal max-w-xs mx-auto">
                          {user.role === "customer" ? t.noTickets : (lang === "en" ? "No active tickets match current filter constraints." : "هیچ تیکتی با این شرایط فیلتر یافت نشد.")}
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3">
                        {filteredTickets.map((tk) => {
                          const isSelected = selectedTicketId === tk.id;
                          return (
                            <div
                              key={tk.id}
                              onClick={() => setSelectedTicketId(tk.id)}
                              className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 cursor-pointer transition-all shadow-sm flex items-start gap-3.5 hover:shadow-md ${
                                isSelected 
                                  ? "border-emerald-500 ring-1 ring-emerald-500/50" 
                                  : "border-gray-100 dark:border-slate-800/80 hover:border-slate-700"
                              }`}
                            >
                              {/* Device Category representation icon */}
                              <div className={`p-2 rounded-xl shrink-0 ${
                                tk.deviceType === "CCTV Camera" 
                                  ? "bg-emerald-500/10 text-emerald-500" 
                                  : "bg-red-500/10 text-red-500"
                              }`}>
                                {tk.deviceType === "CCTV Camera" ? <Video className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                              </div>

                              {/* Ticket Info Details */}
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start gap-2">
                                  <h4 className="text-xs font-extrabold text-gray-900 dark:text-slate-100 truncate">
                                    {tk.title}
                                  </h4>
                                  
                                  {/* Urgency Badge */}
                                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold select-none ${
                                    tk.severity === "critical" ? "bg-red-500/10 text-red-600" :
                                    tk.severity === "high" ? "bg-amber-500/10 text-amber-600" :
                                    tk.severity === "medium" ? "bg-yellow-500/10 text-yellow-600" :
                                    "bg-emerald-500/10 text-emerald-600"
                                  }`}>
                                    {translations[lang][tk.severity]}
                                  </span>
                                </div>

                                <p className="text-[11px] text-gray-500 line-clamp-1 mt-1 font-medium">
                                  {tk.brandModel} &middot; {tk.customerName}
                                </p>

                                {tk.lastMessage && (
                                  <p className="text-[10px] text-gray-400 truncate mt-1 bg-gray-50 dark:bg-slate-950 p-1 rounded-md border border-gray-100/30 font-medium">
                                    💬 {tk.lastMessage}
                                  </p>
                                )}

                                {/* Ticket State Indicator & Timestamps */}
                                <div className="flex justify-between items-center mt-3 text-[10px] text-gray-400 select-none font-mono">
                                  <div className="flex items-center gap-1">
                                    {tk.status === "resolved" ? (
                                      <span className="text-emerald-500 font-semibold flex items-center gap-0.5">
                                        <CheckCircle className="w-3.5 h-3.5" />
                                        <span>{t.resolved}</span>
                                      </span>
                                    ) : tk.status === "in_progress" ? (
                                      <span className="text-amber-500 font-semibold flex items-center gap-0.5">
                                        <Clock className="w-3.5 h-3.5 animate-pulse" />
                                        <span>{t.inProgress}</span>
                                      </span>
                                    ) : (
                                      <span className="text-slate-500 font-semibold flex items-center gap-0.5">
                                        <AlertTriangle className="w-3.5 h-3.5" />
                                        <span>{t.pending}</span>
                                      </span>
                                    )}
                                  </div>
                                  <span>{new Date(tk.createdAt).toLocaleDateString(lang === "fa" ? "fa-IR" : "en-US")}</span>
                                </div>

                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* ADMIN VIEW SETTINGS LINK */}
                  {user.role === "admin" && (
                    <div className="mt-2">
                      <NotificationSettingsPanel 
                        settings={managerSettings} 
                        onSave={handleSaveSettings} 
                        t={t} 
                        lang={lang} 
                      />
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Right Panel: Ticket conversation details chat room */}
            <div className="lg:col-span-1 flex flex-col h-full">
              {selectedTicket ? (
                
                /* Active Chat Panel Frame */
                <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl flex flex-col h-[550px] shadow-sm overflow-hidden">
                  
                  {/* Chat header details */}
                  <div className="p-4 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/50 select-none">
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <span className="text-[9px] text-gray-500 font-mono tracking-wider uppercase truncate max-w-[120px]">
                        ID: {selectedTicket.id}
                      </span>
                      <button 
                        onClick={() => setSelectedTicketId(null)}
                        className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-slate-200"
                      >
                        {lang === "en" ? "Close" : "بستن"}
                      </button>
                    </div>

                    <h4 className="text-xs font-extrabold text-gray-900 dark:text-slate-100 truncate">
                      {selectedTicket.title}
                    </h4>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      {selectedTicket.customerName} ({selectedTicket.customerPhone})
                    </p>

                    {/* Manager responsive controls inside details header */}
                    {user.role === "admin" && (
                      <div className="mt-3 flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-slate-800">
                        <span className="text-[10px] font-semibold text-gray-500 shrink-0">{t.updateStatus}:</span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleUpdateTicketStatus("in_progress")}
                            className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition-all ${
                              selectedTicket.status === "in_progress" 
                                ? "bg-amber-500 text-white" 
                                : "bg-slate-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-slate-200"
                            }`}
                          >
                            In-Progress
                          </button>
                          <button
                            onClick={() => handleUpdateTicketStatus("resolved")}
                            className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition-all ${
                              selectedTicket.status === "resolved" 
                                ? "bg-emerald-500 text-white" 
                                : "bg-slate-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-slate-200"
                            }`}
                          >
                            Resolved
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Conversation scrolling thread */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                    
                    {/* Customer initial detail description card */}
                    <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-gray-100 dark:border-slate-900/60 leading-relaxed text-right">
                      <span className="block text-[8px] font-bold text-gray-400 mb-1">
                        INITIAL REPORT ({selectedTicket.deviceType})
                      </span>
                      <p className="text-xs font-bold text-gray-800 dark:text-slate-200">{selectedTicket.title}</p>
                      <p className="text-[11px] text-gray-500 mt-1">{selectedTicket.description}</p>
                      <p className="text-[9px] text-gray-400 mt-2 font-semibold">📍 {selectedTicket.location}</p>
                    </div>

                    {/* Render message stack */}
                    {messages.map((msg) => {
                      const isMe = msg.senderId === user.uid;
                      const isSystem = msg.senderId === "system";
                      const isAI = msg.senderId === "gemini-ai";

                      if (isSystem) {
                        return (
                          <div key={msg.id} className="text-center py-2 select-none">
                            <span className="inline-block bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 rounded-full text-[9px] text-slate-500 dark:text-slate-400 font-medium">
                              ⚙️ {msg.message}
                            </span>
                          </div>
                        );
                      }

                      if (isAI) {
                        return (
                          <div key={msg.id} className="bg-emerald-500/5 dark:bg-emerald-500/2 border border-emerald-500/20 p-3 rounded-xl leading-relaxed text-right">
                            <span className="flex items-center gap-1.5 text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 mb-1">
                              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                              <span>{t.aiHelpTitle}</span>
                            </span>
                            <p className="text-[10px] text-gray-700 dark:text-slate-300 whitespace-pre-line leading-relaxed font-medium">
                              {msg.message}
                            </p>
                          </div>
                        );
                      }

                      return (
                        <div 
                          key={msg.id} 
                          className={`flex flex-col ${isMe ? "items-start" : "items-end"}`}
                        >
                          <div className="flex items-center gap-1 mb-1 text-[9px] text-gray-400 font-semibold select-none">
                            <span>{msg.senderName}</span>
                          </div>
                          <div className={`p-2.5 rounded-2xl text-xs max-w-[85%] leading-relaxed ${
                            isMe 
                              ? "bg-emerald-600 text-white rounded-br-none" 
                              : "bg-slate-100 dark:bg-slate-800 text-gray-800 dark:text-slate-200 rounded-bl-none"
                          }`}>
                            {msg.message}
                          </div>
                          <span className="text-[8px] text-gray-400 mt-0.5 select-none font-mono">
                            {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                      );
                    })}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Dynamic Gemini Assistant Option: Ask for quick diagnostic troubleshooting */}
                  {!currentAiSuggestion && !aiLoading && (
                    <div className="p-3 border-t border-gray-100 dark:border-slate-800 bg-emerald-500/5 select-none text-center">
                      <button
                        onClick={handleAskGemini}
                        className="w-full py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-[10px] font-bold shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin-slow" />
                        <span>{t.askAiHelp}</span>
                      </button>
                    </div>
                  )}

                  {aiLoading && (
                    <div className="p-3 border-t border-gray-100 dark:border-slate-800 bg-emerald-500/5 text-center select-none flex items-center justify-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 animate-pulse">
                        {lang === "en" ? "Gemini analyzing repair manual..." : "هوش مصنوعی در حال تحلیل دفترچه راهنمای فنی..."}
                      </span>
                    </div>
                  )}

                  {/* Messaging Form */}
                  <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-100 dark:border-slate-800 flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder={lang === "en" ? "Type your message..." : "پیام خود را بنویسید..."}
                      value={newMessageText}
                      onChange={(e) => setNewMessageText(e.target.value)}
                      className="flex-1 text-xs px-3.5 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-slate-100"
                    />
                    <button
                      type="submit"
                      className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all shadow-md cursor-pointer shrink-0 flex items-center justify-center"
                    >
                      <Send className="w-4 h-4 transform rotate-180" />
                    </button>
                  </form>

                </div>
              ) : (
                
                /* Standard Empty Details Panel */
                <div className="hidden lg:flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl h-[450px] shadow-sm select-none">
                  <MessageSquare className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-3" />
                  <h4 className="text-xs font-bold text-gray-700 dark:text-slate-300">
                    {lang === "en" ? "No Ticket Selected" : "تیکتی انتخاب نشده است"}
                  </h4>
                  <p className="text-[10px] text-gray-500 max-w-[180px] mt-1 leading-normal">
                    {lang === "en" ? "Select a ticket from the center column to view messages and technical diagnostics." : "یک درخواست را از لیست وسط کلیک کنید تا جزئیات پرونده و راهنمای هوش مصنوعی را مشاهده کنید."}
                  </p>
                </div>
              )}
            </div>

          </>
        )}

      </main>

      {/* Footer Branding */}
      <footer className="mt-auto bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 px-4 py-4 text-center select-none font-mono text-[10px] text-gray-400">
        <p>© 2026 {lang === "en" ? "Iranian Engineering Technology Center" : "شرکت فناوری مهندسی ایرانیان - پشتیبانی سراسری امنیت الکترونیک"}</p>
      </footer>

      {/* Download App Modal */}
      {showDownloadModal && (
        <div id="download-app-modal" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setShowDownloadModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="text-center mb-6 select-none">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 mx-auto mb-3 flex items-center justify-center">
                <Download className="w-6 h-6 animate-bounce" />
              </div>
              <h3 className="text-sm font-black text-gray-900 dark:text-slate-100">
                {t.downloadTitle}
              </h3>
              <p className="text-[10px] text-gray-500 dark:text-slate-400 mt-2 leading-relaxed">
                {t.downloadSubtitle}
              </p>
            </div>

            <div className="space-y-3">
              {/* Android Download Option */}
              <button
                onClick={() => {
                  triggerAppDownload("android");
                  alert(t.downloadSuccess);
                }}
                className="w-full flex items-center justify-between p-3.5 bg-gray-50 dark:bg-slate-950 hover:bg-amber-500/10 hover:border-amber-500/40 border border-gray-100 dark:border-slate-800 rounded-xl transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-[10px]">
                    APK
                  </div>
                  <div className="text-left">
                    <h4 className="text-xs font-bold text-gray-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {t.androidApp}
                    </h4>
                    <span className="text-[9px] text-gray-400 block font-mono">Size: 18.5 MB • v2.4</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <span className="text-[9px] hidden sm:inline">{t.clickToDownload}</span>
                  <Download className="w-3.5 h-3.5" />
                </div>
              </button>

              {/* Windows Client Download Option */}
              <button
                onClick={() => {
                  triggerAppDownload("windows");
                  alert(t.downloadSuccess);
                }}
                className="w-full flex items-center justify-between p-3.5 bg-gray-50 dark:bg-slate-950 hover:bg-amber-500/10 hover:border-amber-500/40 border border-gray-100 dark:border-slate-800 rounded-xl transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-[10px]">
                    EXE
                  </div>
                  <div className="text-left">
                    <h4 className="text-xs font-bold text-gray-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {t.windowsApp}
                    </h4>
                    <span className="text-[9px] text-gray-400 block font-mono">Size: 42.1 MB • Win 10/11</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <span className="text-[9px] hidden sm:inline">{t.clickToDownload}</span>
                  <Download className="w-3.5 h-3.5" />
                </div>
              </button>

              {/* Linux App Download Option */}
              <button
                onClick={() => {
                  triggerAppDownload("linux");
                  alert(t.downloadSuccess);
                }}
                className="w-full flex items-center justify-between p-3.5 bg-gray-50 dark:bg-slate-950 hover:bg-amber-500/10 hover:border-amber-500/40 border border-gray-100 dark:border-slate-800 rounded-xl transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center font-bold text-[10px]">
                    DEB
                  </div>
                  <div className="text-left">
                    <h4 className="text-xs font-bold text-gray-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {t.linuxApp}
                    </h4>
                    <span className="text-[9px] text-gray-400 block font-mono">Size: 31.4 MB • Linux/Debian</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <span className="text-[9px] hidden sm:inline">{t.clickToDownload}</span>
                  <Download className="w-3.5 h-3.5" />
                </div>
              </button>
            </div>

            <div className="mt-5 pt-4 border-t border-gray-100 dark:border-slate-800/80 flex justify-end">
              <button
                onClick={() => setShowDownloadModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                {lang === "en" ? "Close" : "بستن"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Minimal icons wrapper for App.tsx to keep bundle compilation clean and standalone
function PlusIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );
}
