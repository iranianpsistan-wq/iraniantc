import React, { useEffect, useState, useRef } from "react";
import { 
  Smartphone, Bell, Eye, EyeOff, Volume2, VolumeX, ShieldAlert, CheckCircle, Clock, Trash2, 
  MessageSquare, Settings, Share2, Zap
} from "lucide-react";
import { SimulatedAlert } from "../types";

interface ManagerMobileSimulatorProps {
  onSelectTicket: (ticketId: string) => void;
  activeTicketId: string | null;
}

export default function ManagerMobileSimulator({ onSelectTicket, activeTicketId }: ManagerMobileSimulatorProps) {
  const [alerts, setAlerts] = useState<SimulatedAlert[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pulse, setPulse] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Poll for notifications every 2 seconds from the server
  useEffect(() => {
    let active = true;

    const pollNotifications = async () => {
      try {
        const res = await fetch("/api/notifications/poll");
        if (res.ok && active) {
          const data: SimulatedAlert[] = await res.json();
          
          // Check if we got a NEW notification to play sound and trigger vibration pulse
          if (data.length > alerts.length && alerts.length > 0) {
            triggerNotificationEffects();
          }
          
          // Reverse order so newest notifications are on top
          setAlerts([...data].reverse());
        }
      } catch (err) {
        console.error("Failed to poll notifications", err);
      }
    };

    pollNotifications();
    const interval = setInterval(pollNotifications, 2500);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [alerts.length]);

  const triggerNotificationEffects = () => {
    // 1. Visual pulse animation
    setPulse(true);
    setTimeout(() => setPulse(false), 1200);

    // 2. Play synthesized notification ring/buzz sound
    if (soundEnabled) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioContextRef.current = ctx;
          
          // Simple double-beep "attention" tone
          const osc1 = ctx.createOscillator();
          const gainNode = ctx.createGain();
          
          osc1.type = "sine";
          osc1.frequency.setValueAtTime(880, ctx.currentTime); // High A
          osc1.frequency.setValueAtTime(1100, ctx.currentTime + 0.12); // High C#
          
          gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
          
          osc1.connect(gainNode);
          gainNode.connect(ctx.destination);
          
          osc1.start();
          osc1.stop(ctx.currentTime + 0.4);
        }
      } catch (e) {
        console.warn("Could not play synthesized audio notification", e);
      }
    }
  };

  const clearAlerts = async () => {
    try {
      const res = await fetch("/api/notifications/clear", { method: "POST" });
      if (res.ok) {
        setAlerts([]);
      }
    } catch (err) {
      console.error("Failed to clear notification logs", err);
    }
  };

  const handleAlertClick = (ticketId: string) => {
    onSelectTicket(ticketId);
    // Unread to read locally is just for immediate feedback, poll will fetch proper
    setIsUnlocked(true);
  };

  return (
    <div id="mobile-simulator-section" className="flex flex-col items-center justify-center p-4">
      <div className="text-center mb-4">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center justify-center gap-2">
          <Smartphone className="w-4 h-4 text-emerald-500 animate-bounce" />
          Manager Mobile Alert Simulator
        </h3>
        <p className="text-xs text-gray-500 max-w-[280px]">
          Simulates how the manager receives real-time ticket alerts on their smartphone.
        </p>
      </div>

      {/* Smartphone Shell Frame */}
      <div 
        className={`relative w-[290px] h-[550px] bg-slate-900 rounded-[40px] border-[12px] border-slate-800 shadow-2xl overflow-hidden transition-all duration-300 ${
          pulse ? "ring-8 ring-emerald-500/50 scale-105" : "ring-1 ring-slate-700"
        }`}
      >
        {/* Dynamic Speaker & Camera Notch */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-xl z-20 flex items-center justify-center gap-1.5 px-3">
          <div className="w-8 h-1 bg-slate-700 rounded-full"></div>
          <div className="w-2.5 h-2.5 bg-slate-900 rounded-full border border-slate-800"></div>
        </div>

        {/* Home/Power indicator bar bottom */}
        <div className="absolute bottom-1.5 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-slate-500/50 rounded-full z-20"></div>

        {/* Screen Content */}
        <div className="relative w-full h-full bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-4 pt-8 pb-6 overflow-y-auto flex flex-col justify-between">
          
          {/* Status Bar */}
          <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono px-1 select-none z-10">
            <div>12:45 PM</div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-2.5 h-2.5 text-amber-400 animate-pulse" />
              <Volume2 className="w-2.5 h-2.5" />
              <span>LTE</span>
              <div className="w-5 h-2.5 border border-gray-500 rounded-sm p-0.5 flex items-center">
                <div className="w-full h-full bg-emerald-500 rounded-2xs"></div>
              </div>
            </div>
          </div>

          {/* Screen Display Content */}
          <div className="flex-1 flex flex-col mt-3 overflow-hidden">
            
            {/* Simulation Header with Controls */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
              <div className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${alerts.length > 0 ? "bg-red-500 animate-ping" : "bg-emerald-500"}`}></div>
                <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase">
                  {isUnlocked ? "Dashboard" : "Lock Screen"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setSoundEnabled(!soundEnabled)} 
                  className="p-1 text-slate-400 hover:text-white transition-colors"
                  title="Toggle Notification Sound"
                >
                  {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-red-400" />}
                </button>
                <button 
                  onClick={clearAlerts} 
                  className="p-1 text-slate-400 hover:text-red-400 transition-colors"
                  title="Clear Notification History"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Lockscreen Mode vs App Mode */}
            {!isUnlocked ? (
              // Lock Screen view (Focus on Alerts and notification stacks)
              <div className="flex-1 flex flex-col justify-start overflow-y-auto pr-0.5 space-y-2">
                <div className="text-center my-4 py-2 select-none">
                  <div className="text-3xl font-light text-slate-100 tracking-wide">12:45</div>
                  <div className="text-[10px] text-slate-400 mt-1">Monday, July 6</div>
                </div>

                {alerts.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center opacity-60 px-4">
                    <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center mb-2">
                      <Bell className="w-5 h-5 text-slate-500" />
                    </div>
                    <span className="text-[10px] font-medium text-slate-400">No Notifications</span>
                    <p className="text-[9px] text-slate-500 mt-0.5">Submit a ticket or send a message to trigger an alert.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {alerts.map((alert) => (
                      <div 
                        key={alert.id}
                        onClick={() => handleAlertClick(alert.ticketId)}
                        className={`group relative bg-slate-800/90 border-l-4 ${
                          alert.severity === "critical" ? "border-red-500" :
                          alert.severity === "high" ? "border-amber-500" :
                          "border-emerald-500"
                        } p-2.5 rounded-xl cursor-pointer hover:bg-slate-700/90 transition-all shadow-md transform hover:-translate-y-0.5`}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="bg-emerald-500/10 p-1 rounded-md text-emerald-400">
                              <Bell className="w-3 h-3 animate-swing" />
                            </span>
                            <span className="text-[10px] font-bold text-slate-200 line-clamp-1">Iranian Tech</span>
                          </div>
                          <span className="text-[8px] text-slate-500 font-mono">Just Now</span>
                        </div>
                        <div className="mt-1">
                          <p className="text-[10px] font-semibold text-white line-clamp-1">
                            {alert.customerName}: {alert.title}
                          </p>
                          <p className="text-[9px] text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                            {alert.description}
                          </p>
                        </div>
                        <div className="mt-1.5 flex items-center gap-1">
                          <span className={`text-[7px] px-1 py-0.2 rounded-full font-bold uppercase tracking-wider ${
                            alert.severity === "critical" ? "bg-red-500/20 text-red-300" :
                            alert.severity === "high" ? "bg-amber-500/20 text-amber-300" :
                            "bg-emerald-500/20 text-emerald-300"
                          }`}>
                            {alert.severity}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              // Inside Manager App Mode (Detailed View of notification logs)
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="bg-slate-800/50 p-2 rounded-lg mb-3 flex items-center justify-between text-[10px]">
                  <span className="text-slate-300 font-semibold flex items-center gap-1">
                    <Settings className="w-3 h-3 text-emerald-400 animate-spin-slow" />
                    System Active Logs
                  </span>
                  <button 
                    onClick={() => setIsUnlocked(false)} 
                    className="text-[8px] text-emerald-400 hover:underline"
                  >
                    Lock Device
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 pr-0.5">
                  {alerts.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 text-[10px]">
                      No alert logs registered.
                    </div>
                  ) : (
                    alerts.map((alert) => (
                      <div 
                        key={alert.id}
                        onClick={() => onSelectTicket(alert.ticketId)}
                        className={`bg-slate-800/40 p-2 rounded-lg border border-slate-800/80 cursor-pointer hover:border-slate-700 transition-all ${
                          activeTicketId === alert.ticketId ? "ring-1 ring-emerald-500 bg-slate-800/80" : ""
                        }`}
                      >
                        <div className="flex justify-between items-center text-[8px] text-slate-500">
                          <span>ID: {alert.ticketId}</span>
                          <span>{new Date(alert.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <div className="text-[10px] font-bold text-slate-200 mt-0.5">{alert.title}</div>
                        <div className="text-[9px] text-slate-400 mt-0.5 line-clamp-1">From: {alert.customerName}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Swipe Up/Home Lock Button */}
          <div className="mt-2 flex justify-center">
            <button 
              onClick={() => setIsUnlocked(!isUnlocked)}
              className="px-6 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-full text-[9px] transition-all font-semibold uppercase tracking-wider"
            >
              {isUnlocked ? "Lock Screen" : "Swipe To Open"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
