import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  User,
  LogOut,
  UserPlus,
  Brain,
  Sliders,
  Laptop,
  Sun,
  Moon,
  Info,
  Trash2,
  Search,
  Check,
  Save,
  ShieldAlert,
  Sparkles
} from "lucide-react";
import { Settings, Memory } from "../types";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onUpdateSettings: (settings: Settings) => void;
}

type TabType = "account" | "switch" | "memories" | "instructions" | "appearance" | "about";

export default function SettingsModal({
  isOpen,
  onClose,
  settings,
  onUpdateSettings
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>("account");
  
  // Temporary state for edits
  const [profileName, setProfileName] = useState(settings.account.name);
  const [profileEmail, setProfileEmail] = useState(settings.account.email);
  const [avatar, setAvatar] = useState(settings.account.avatarUrl);
  const [memorySearch, setMemorySearch] = useState("");
  const [custInstructions, setCustInstructions] = useState(settings.instructions.customInstructions);
  const [newMemoryText, setNewMemoryText] = useState("");

  const handleSaveAccount = () => {
    onUpdateSettings({
      ...settings,
      account: {
        ...settings.account,
        name: profileName,
        email: profileEmail,
        avatarUrl: avatar
      }
    });
    alert("Account updated successfully!");
  };

  const handleSaveInstructions = () => {
    onUpdateSettings({
      ...settings,
      instructions: {
        customInstructions: custInstructions
      }
    });
    alert("Custom instructions saved!");
  };

  const handleToggleMemories = () => {
    onUpdateSettings({
      ...settings,
      memories: {
        ...settings.memories,
        enabled: !settings.memories.enabled
      }
    });
  };

  const handleDeleteMemory = (id: string) => {
    const updatedMemories = settings.memories.savedMemories.filter(m => m.id !== id);
    onUpdateSettings({
      ...settings,
      memories: {
        ...settings.memories,
        savedMemories: updatedMemories
      }
    });
  };

  const handleAddMemory = () => {
    if (!newMemoryText.trim()) return;
    const newMem: Memory = {
      id: crypto.randomUUID(),
      text: newMemoryText.trim(),
      timestamp: new Date().toLocaleDateString()
    };
    onUpdateSettings({
      ...settings,
      memories: {
        ...settings.memories,
        savedMemories: [newMem, ...settings.memories.savedMemories]
      }
    });
    setNewMemoryText("");
  };

  const handleAddAccount = () => {
    const name = prompt("Enter account name:");
    const email = prompt("Enter account email:");
    if (name && email) {
      const newAcc = {
        name,
        email,
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`
      };
      onUpdateSettings({
        ...settings,
        switchAccount: {
          ...settings.switchAccount,
          accounts: [...settings.switchAccount.accounts, newAcc]
        }
      });
    }
  };

  const handleSelectAccount = (email: string) => {
    const selected = settings.switchAccount.accounts.find(a => a.email === email);
    if (selected) {
      onUpdateSettings({
        ...settings,
        account: {
          name: selected.name,
          email: selected.email,
          avatarUrl: selected.avatarUrl
        },
        switchAccount: {
          ...settings.switchAccount,
          activeEmail: email
        }
      });
    }
  };

  const handleSetTheme = (theme: "dark" | "light" | "system") => {
    onUpdateSettings({
      ...settings,
      appearance: {
        theme
      }
    });
  };

  const filteredMemories = settings.memories.savedMemories.filter(m =>
    m.text.toLowerCase().includes(memorySearch.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div id="settings-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
      <motion.div
        id="settings-panel-container"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="flex flex-col md:flex-row h-full max-h-[90vh] md:max-h-[620px] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/45 backdrop-blur-3xl shadow-[0_24px_50px_-12px_rgba(0,0,0,0.8)]"
      >
        {/* Sidebar Tabs */}
        <div id="settings-sidebar" className="w-full md:w-56 border-b md:border-b-0 md:border-r border-white/5 bg-black/20 p-3 md:p-4 flex flex-row md:flex-col justify-between items-center md:items-stretch gap-3 shrink-0 overflow-x-auto md:overflow-x-visible">
          <div className="flex md:flex-col items-center md:items-stretch gap-3 md:gap-0 w-full overflow-x-auto md:overflow-x-visible scrollbar-none">
            <div className="hidden md:flex mb-6 px-2 items-center gap-2">
              <Sliders className="h-5 w-5 text-neutral-300" />
              <h2 className="text-sm font-semibold text-neutral-200">Settings</h2>
            </div>
            
            <nav className="flex md:flex-col gap-1 w-full overflow-x-auto md:overflow-x-visible py-1 md:py-0">
              {(
                [
                  { id: "account", label: "Account", icon: User },
                  { id: "switch", label: "Switch Profile", icon: UserPlus },
                  { id: "memories", label: "Memories", icon: Brain },
                  { id: "instructions", label: "Instructions", icon: Sparkles },
                  { id: "appearance", label: "Appearance", icon: Moon },
                  { id: "about", label: "About", icon: Info }
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 md:gap-3 rounded-lg px-2.5 md:px-3 py-1.5 md:py-2.5 text-left text-xs font-medium transition-all shrink-0 ${
                      isActive
                        ? "bg-white/10 border border-white/5 text-white font-bold"
                        : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <button
            onClick={onClose}
            className="hidden md:flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-center text-xs font-medium text-neutral-400 hover:bg-white/5 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
            Close Settings
          </button>
        </div>

        {/* Tab Content Panel */}
        <div id="settings-content-pane" className="flex-1 flex flex-col bg-transparent overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
            <h3 className="text-sm font-semibold text-white capitalize">
              {activeTab === "switch" ? "Switch Profile" : activeTab}
            </h3>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-neutral-400 hover:bg-white/5 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content Body */}
          <div className="flex-1 p-6 text-sm text-neutral-300">
            {activeTab === "account" && (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <img
                    src={avatar}
                    alt="Avatar"
                    className="h-16 w-16 rounded-full border-2 border-white/10 bg-black/40"
                  />
                  <div>
                    <h4 className="font-semibold text-white">Profile Photo</h4>
                    <p className="text-xs text-neutral-400">Avatar generated automatically based on your identifier.</p>
                    <button
                      onClick={() => setAvatar(`https://api.dicebear.com/7.x/bottts/svg?seed=${Math.random().toString()}`)}
                      className="mt-2 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-neutral-200 hover:bg-white/10 transition"
                    >
                      Regenerate Avatar
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-400 mb-1">Display Name</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-xs text-white focus:border-white/25 focus:outline-none focus:ring-0"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-xs text-white focus:border-white/25 focus:outline-none focus:ring-0"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={handleSaveAccount}
                      className="flex items-center gap-1.5 rounded-lg bg-indigo-500 border border-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-600 transition"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save Account Changes
                    </button>
                    <button className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-neutral-300 hover:bg-white/10 hover:text-white transition">
                      Manage Account
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "switch" && (
              <div className="space-y-4">
                <p className="text-xs text-neutral-400 mb-2">Switch between multiple saved user profiles instantly.</p>
                
                <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                  {settings.switchAccount.accounts.map((acc) => {
                    const isActive = settings.account.email === acc.email;
                    return (
                      <div
                        key={acc.email}
                        onClick={() => handleSelectAccount(acc.email)}
                        className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition-all ${
                          isActive
                            ? "border-indigo-500/30 bg-indigo-500/10"
                            : "border-white/10 bg-white/5 hover:bg-white/10"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <img src={acc.avatarUrl} alt={acc.name} className="h-8 w-8 rounded-full border border-white/10 bg-black/40" />
                          <div>
                            <p className="text-xs font-semibold text-white">{acc.name}</p>
                            <p className="text-[10px] text-neutral-400">{acc.email}</p>
                          </div>
                        </div>
                        {isActive && (
                          <span className="flex items-center gap-1 rounded bg-indigo-500/20 border border-indigo-500/30 px-2 py-0.5 text-[10px] font-medium text-indigo-400">
                            <Check className="h-3 w-3" /> Active
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button
                    onClick={handleAddAccount}
                    className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/10 transition"
                  >
                    <UserPlus className="h-4.5 w-4.5" />
                    Add Profile
                  </button>

                  <button className="flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/20 transition">
                    <LogOut className="h-4.5 w-4.5" />
                    Logout All
                  </button>
                </div>
              </div>
            )}

            {activeTab === "memories" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl bg-white/5 p-3.5 border border-white/10">
                  <div>
                    <h4 className="font-semibold text-white text-xs">Enable Chat Memories</h4>
                    <p className="text-[11px] text-neutral-400">Allows AI to remember important details across sessions.</p>
                  </div>
                  <button
                    onClick={handleToggleMemories}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      settings.memories.enabled ? "bg-indigo-500" : "bg-neutral-800"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        settings.memories.enabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {settings.memories.enabled && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 mt-4">
                      <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-neutral-500" />
                        <input
                          type="text"
                          placeholder="Search saved memories..."
                          value={memorySearch}
                          onChange={(e) => setMemorySearch(e.target.value)}
                          className="w-full rounded-lg border border-white/10 bg-black/40 pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-white/20"
                        />
                      </div>
                    </div>

                    {/* New memory form */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add a new custom memory manually..."
                        value={newMemoryText}
                        onChange={(e) => setNewMemoryText(e.target.value)}
                        className="flex-1 rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-white focus:outline-none"
                      />
                      <button
                        onClick={handleAddMemory}
                        className="rounded-lg bg-indigo-500 border border-indigo-600 px-3 py-1.5 text-xs text-white font-semibold hover:bg-indigo-600 transition"
                      >
                        Add
                      </button>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-black/40 max-h-[180px] overflow-y-auto p-2 space-y-1">
                      {filteredMemories.length === 0 ? (
                        <p className="text-center text-xs text-neutral-500 py-6">No saved memories found</p>
                      ) : (
                        filteredMemories.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between rounded-lg bg-white/5 p-2 text-xs hover:bg-white/10 transition"
                          >
                            <span className="text-neutral-200">{m.text}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-neutral-500 font-mono">{m.timestamp}</span>
                              <button
                                onClick={() => handleDeleteMemory(m.id)}
                                className="rounded p-1 text-neutral-400 hover:bg-white/10 hover:text-red-400 transition"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "instructions" && (
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-white text-xs mb-1">Custom Instructions</h4>
                  <p className="text-xs text-neutral-400 mb-3">
                    These instructions guide the AI's behavior, tone, style, and persona in every chat session.
                  </p>
                  
                  <textarea
                    rows={6}
                    value={custInstructions}
                    onChange={(e) => setCustInstructions(e.target.value.slice(0, 1500))}
                    placeholder="E.g., Speak in a professional tone. Keep responses highly detailed. Use bullet points whenever summarizing code blocks."
                    className="w-full rounded-xl border border-white/10 bg-black/40 p-4 text-xs font-sans text-white focus:border-white/20 focus:outline-none resize-none"
                  />
                  
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[10px] text-neutral-500">
                      {custInstructions.length} / 1500 characters
                    </span>
                    <button
                      onClick={handleSaveInstructions}
                      className="flex items-center gap-1.5 rounded-lg bg-indigo-500 border border-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600 transition"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save Instructions
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "appearance" && (
              <div className="space-y-4">
                <p className="text-xs text-neutral-400 mb-4 font-normal">Apply customized style layout schemes instantly.</p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 text-center transition-all">
                    <Sparkles className="mb-2 h-5 w-5 text-indigo-400" />
                    <span className="text-xs font-semibold text-white">Frosted Glass Theme</span>
                    <span className="text-[10px] text-neutral-400 mt-1">Active Concept Aesthetic</span>
                  </div>
                  
                  <div className="flex flex-col items-center justify-center rounded-xl border border-white/5 bg-white/5 p-4 text-center opacity-60">
                    <Laptop className="mb-2 h-5 w-5 text-neutral-400" />
                    <span className="text-xs font-medium text-neutral-300">Default Dark</span>
                    <span className="text-[10px] text-neutral-500 mt-1">Inherited system defaults</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "about" && (
              <div className="space-y-4">
                <div className="rounded-xl border border-white/10 bg-black/25 p-4 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-indigo-500/20 border border-indigo-500/30 p-2 text-indigo-400">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-display font-semibold text-white">Nexus AI</h4>
                      <p className="text-xs text-neutral-400">Version 1.2.0 (Frosted Elite)</p>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-400 leading-relaxed font-normal">
                    A gorgeous, elite frosted-glass platform utilizing rich translucent backdrops, visual gradient accents, system-wide persistence, saved memory management, and high-performance Gemini LLM capabilities.
                  </p>

                  <div className="border-t border-white/5 pt-3 text-[11px] text-neutral-500 space-y-1">
                    <p>Developer: <span className="text-neutral-400">Google AI Studio Build Team</span></p>
                    <p>Core Model: <span className="text-neutral-400">models/gemini-2.5-flash</span></p>
                    <p>Interface Framework: <span className="text-neutral-400">React + Vite + Tailwind CSS</span></p>
                  </div>
                </div>

                <div className="flex gap-4 text-xs font-medium text-neutral-500 px-1 pt-1">
                  <a href="#" className="hover:text-neutral-300">Privacy Policy</a>
                  <span>•</span>
                  <a href="#" className="hover:text-neutral-300">Terms of Service</a>
                  <span>•</span>
                  <a href="#" className="hover:text-neutral-300">Contact Support</a>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
