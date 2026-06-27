"use client";

import React, { useState, useEffect } from "react";
import {
  User,
  Shield,
  Bell,
  Zap,
  Palette,
  ChevronRight,
  Check,
  Save,
  Moon,
  Sun,
  Monitor,
  LogOut,
  Languages,
  Brain,
  Target,
  Download,
  Trash2,
  Globe,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { logout } from "@/app/auth/actions";
import { updateProfile, updateSettings, exportData, deleteAccount } from "./actions";
import { createClient } from "@/lib/supabase/client";
import { createNotification } from "../notifications/actions";
import { AnimatePresence, motion } from "framer-motion";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("Profile");
  const { theme, setTheme } = useTheme();
  const [isSaving, setIsSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [settings, setSettings] = useState<any>({
    language: "English",
    ai_model: "Momentum-1",
    ai_length: "Medium",
    daily_hours: 8,
    study_time: "Morning",
    notifications_enabled: true
  });

  const supabase = createClient();

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    if (data) {
      setProfile(data);
      if (data.settings) setSettings(data.settings);
    }
  }

  const tabs = [
    { id: "Profile", label: "Profile Identity", icon: User },
    { id: "Appearance", label: "Visual Aesthetics", icon: Palette },
    { id: "Language", label: "Linguistic Sync", icon: Globe },
    { id: "AI", label: "Neural Config", icon: Brain },
    { id: "Goals", label: "Mandate Logic", icon: Target },
    { id: "Privacy", label: "Terminal Control", icon: Shield },
  ];

  const handleUpdateSettings = async (newVal: any) => {
    const updated = { ...settings, ...newVal };
    setSettings(updated);
    setIsSaving(true);
    await updateSettings(updated);
    setIsSaving(false);
    createNotification({ title: "Settings Synchronized", message: "Your OS configuration has been updated.", type: "success" });
  };

  const handleExport = async () => {
    const data = await exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `momentum-os-export-${new Date().toISOString()}.json`;
    a.click();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tighter uppercase italic">System Configurations</h1>
          <p className="text-muted-foreground font-medium">Fine-tuning your Momentum OS instance.</p>
        </div>
        <button
          onClick={() => logout()}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-destructive/10 text-destructive font-bold text-sm hover:bg-destructive/20 transition-colors"
        >
          <LogOut size={18} />
          Terminal Exit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Nav */}
        <div className="lg:col-span-3 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center justify-between p-5 rounded-[28px] transition-all border group text-left",
                activeTab === tab.id
                  ? "bg-card border-primary/20 shadow-xl shadow-primary/5"
                  : "bg-transparent border-transparent hover:bg-card/50"
              )}
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "p-2.5 rounded-xl transition-colors",
                  activeTab === tab.id ? "bg-primary text-primary-foreground" : "bg-accent text-muted-foreground"
                )}>
                  <tab.icon size={18} />
                </div>
                <h3 className={cn("text-xs font-black uppercase tracking-widest", activeTab === tab.id ? "text-foreground" : "text-muted-foreground")}>{tab.label}</h3>
              </div>
              <ChevronRight size={14} className={cn("transition-transform", activeTab === tab.id ? "rotate-90 text-primary" : "text-muted-foreground/20")} />
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-9 bg-card border rounded-[48px] p-10 shadow-xl shadow-black/5 min-h-[600px] relative overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === "Profile" && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                <div className="flex items-baseline justify-between mb-10">
                  <h2 className="text-2xl font-black uppercase tracking-tight">Identity Parameters</h2>
                  {isSaving && <Loader2 className="animate-spin text-primary" size={20} />}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Display Name</label>
                    <input
                      defaultValue={profile?.display_name || ""}
                      onBlur={(e) => handleUpdateSettings({ display_name: e.target.value })}
                      className="w-full bg-accent/30 border-2 border-transparent focus:border-primary/20 p-5 rounded-3xl outline-none font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Operational Bio</label>
                    <input
                      defaultValue={profile?.bio || ""}
                      onBlur={(e) => handleUpdateSettings({ bio: e.target.value })}
                      className="w-full bg-accent/30 border-2 border-transparent focus:border-primary/20 p-5 rounded-3xl outline-none font-bold"
                    />
                  </div>
                </div>

                <div className="pt-10 border-t border-dashed">
                  <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-6">Security Protocol</h3>
                  <button className="bg-accent px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-200 transition-colors">
                    Request Neural Passkey Reset
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === "Appearance" && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                <div className="space-y-2">
                  <h2 className="text-2xl font-black uppercase tracking-tight">Visual Atmosphere</h2>
                  <p className="text-sm text-muted-foreground font-medium">Define the ocular wavelength of your interface.</p>
                </div>

                <div className="grid grid-cols-3 gap-6">
                  {[
                    { id: "light", label: "Solar", icon: Sun },
                    { id: "dark", label: "Void", icon: Moon },
                    { id: "system", label: "Sync", icon: Monitor },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => setTheme(mode.id)}
                      className={cn(
                        "flex flex-col items-center justify-center gap-4 p-10 rounded-[40px] border-2 transition-all group",
                        theme === mode.id ? "border-primary bg-primary/5 shadow-2xl shadow-primary/10 scale-105" : "border-transparent bg-accent/20 hover:bg-accent/40"
                      )}
                    >
                      <mode.icon size={28} className={theme === mode.id ? "text-primary" : "text-muted-foreground"} />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]">{mode.label}</span>
                    </button>
                  ))}
                </div>

                <div className="pt-10 border-t border-dashed space-y-6">
                  <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Interface Tuning</h3>
                  <div className="flex items-center justify-between p-6 bg-accent/20 rounded-3xl">
                    <div>
                      <h4 className="text-sm font-bold">Glass Transparency</h4>
                      <p className="text-[10px] font-medium text-muted-foreground">Enable dynamic backdrop blur.</p>
                    </div>
                    <button className="w-12 h-6 bg-primary rounded-full relative p-1 flex justify-end">
                      <div className="w-4 h-4 bg-white rounded-full" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "Language" && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                <div className="space-y-2">
                  <h2 className="text-2xl font-black uppercase tracking-tight">Linguistic Ingestion</h2>
                  <p className="text-sm text-muted-foreground font-medium">Select your primary communication protocol.</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {["English", "Telugu", "Hindi", "Tamil", "Kannada", "Malayalam"].map((lang) => (
                    <button
                      key={lang}
                      onClick={() => handleUpdateSettings({ language: lang })}
                      className={cn(
                        "p-6 rounded-[32px] border-2 transition-all text-left",
                        settings.language === lang ? "border-primary bg-primary/5 font-black uppercase italic text-xs" : "border-transparent bg-accent/20 hover:bg-accent/40 font-bold text-sm"
                      )}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "AI" && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                <div className="space-y-2">
                  <h2 className="text-2xl font-black uppercase tracking-tight">Neural Configuration</h2>
                  <p className="text-sm text-muted-foreground font-medium">Calibrate the intelligence parameters of the Momentum Coach.</p>
                </div>

                <div className="space-y-8">
                  <div className="space-y-4">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Core AI Model</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {["Momentum-1", "Momentum-Pro"].map(model => (
                        <button
                          key={model}
                          onClick={() => handleUpdateSettings({ ai_model: model })}
                          className={cn(
                            "p-6 rounded-3xl border-2 transition-all",
                            settings.ai_model === model ? "border-indigo-500 bg-indigo-50" : "bg-accent/20 border-transparent hover:bg-accent/40"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <Brain size={20} className={settings.ai_model === model ? "text-indigo-600" : "text-muted-foreground"} />
                            <span className="font-bold text-sm">{model}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      Response Verbosity
                    </h3>
                    <div className="flex gap-4">
                      {["Short", "Medium", "Detailed"].map(l => (
                        <button
                          key={l}
                          onClick={() => handleUpdateSettings({ ai_length: l })}
                          className={cn(
                            "px-6 py-3 rounded-2xl transition-all text-[10px] font-black uppercase tracking-widest",
                            settings.ai_length === l ? "bg-primary text-white" : "bg-accent hover:bg-zinc-200"
                          )}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "Goals" && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                <div className="space-y-2">
                  <h2 className="text-2xl font-black uppercase tracking-tight">Mandate Logic</h2>
                  <p className="text-sm text-muted-foreground font-medium">Set the operating constraints for your mission planning.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Target Daily Working Hours</label>
                    <div className="flex items-center gap-6">
                      <input
                        type="range" min="1" max="16"
                        value={settings.daily_hours}
                        onChange={(e) => handleUpdateSettings({ daily_hours: parseInt(e.target.value) })}
                        className="flex-1 accent-primary"
                      />
                      <span className="w-12 h-12 bg-primary text-white rounded-2xl flex items-center justify-center font-black italic">{settings.daily_hours}</span>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Preferred Deep Work Phase</label>
                    <div className="grid grid-cols-2 gap-2">
                      {["Morning", "Night"].map(p => (
                        <button
                          key={p}
                          onClick={() => handleUpdateSettings({ study_time: p })}
                          className={cn(
                            "py-4 rounded-2xl border-2 transition-all font-bold text-xs",
                            settings.study_time === p ? "border-primary bg-primary/5" : "bg-accent/20 border-transparent"
                          )}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "Privacy" && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12 h-full">
                <div className="space-y-2 text-center py-10">
                  <Shield size={48} className="mx-auto text-primary mb-6" />
                  <h2 className="text-2xl font-black uppercase tracking-tight">Terminal Control</h2>
                  <p className="text-sm text-muted-foreground font-medium">Manage your data sovereignty and system access.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <button
                    onClick={handleExport}
                    className="p-8 rounded-[40px] bg-accent/20 hover:bg-accent/40 border-2 border-transparent transition-all space-y-4 text-left group"
                  >
                    <Download className="text-primary group-hover:scale-110 transition-transform" size={24} />
                    <div>
                      <h3 className="font-bold text-sm">Export Mission Data</h3>
                      <p className="text-[10px] font-medium text-muted-foreground mt-1">Download a JSON archive of your goals, tasks, and neural chat history.</p>
                    </div>
                  </button>
                  <button
                    onClick={() => { if (confirm("Permanently wipe core OS and history?")) deleteAccount(); }}
                    className="p-8 rounded-[40px] bg-destructive/5 hover:bg-destructive/10 border-2 border-transparent hover:border-destructive/20 transition-all space-y-4 text-left group"
                  >
                    <Trash2 className="text-destructive group-hover:scale-110 transition-transform" size={24} />
                    <div>
                      <h3 className="font-bold text-sm text-destructive uppercase tracking-tight">Wipe Instance</h3>
                      <p className="text-[10px] font-bold text-destructive/60 mt-1 uppercase italic tracking-widest leading-relaxed">Permanent termination of all neural links and strategic data.</p>
                    </div>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
