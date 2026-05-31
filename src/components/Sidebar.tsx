import React, { useState, useRef, useEffect } from "react";
import {
  MessageSquare,
  Plus,
  Search,
  Pin,
  Trash2,
  Edit2,
  Settings,
  MoreVertical,
  LogOut,
  FolderDown,
  Sparkles,
  ChevronDown,
  Briefcase,
  TrendingUp,
  Terminal,
  Image
} from "lucide-react";
import { Chat, ChatMode } from "../types";
import { GuptaLogo } from "./GuptaLogo";

export function LogoComponent() {
  return <GuptaLogo className="h-9 w-9" roundedClass="rounded-xl" />;
}

interface SidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onRenameChat: (id: string, newTitle: string) => void;
  onDeleteChat: (id: string) => void;
  onTogglePinChat: (id: string) => void;
  onOpenSettings: () => void;
  userProfile: { name: string; email: string; avatarUrl: string };
  onImportChats: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExportChats: () => void;
  activeMode: ChatMode;
  onSelectMode: (mode: ChatMode) => void;
  className?: string;
}

interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  chatId: string;
}

export default function Sidebar({
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onRenameChat,
  onDeleteChat,
  onTogglePinChat,
  onOpenSettings,
  userProfile,
  onImportChats,
  onExportChats,
  activeMode,
  onSelectMode,
  className
}: SidebarProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    visible: false,
    x: 0,
    y: 0,
    chatId: ""
  });
  
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const editInputRef = useRef<HTMLInputElement>(null);
  const contextMenuRef = useRef<HTMLDivElement>(null);

  // Close context menu on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) {
        setContextMenu(prev => ({ ...prev, visible: false }));
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Set focus on renaming input
  useEffect(() => {
    if (editingChatId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingChatId]);

  const handleContextMenu = (e: React.MouseEvent, chatId: string) => {
    e.preventDefault();
    setContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      chatId
    });
  };

  const triggerRename = (chatId: string, currentTitle: string) => {
    setEditingChatId(chatId);
    setEditTitle(currentTitle);
    setContextMenu(prev => ({ ...prev, visible: false }));
  };

  const handleSaveRename = (chatId: string) => {
    if (editTitle.trim()) {
      onRenameChat(chatId, editTitle.trim());
    }
    setEditingChatId(null);
  };

  const handleKeyDownRename = (e: React.KeyboardEvent, chatId: string) => {
    if (e.key === "Enter") {
      handleSaveRename(chatId);
    } else if (e.key === "Escape") {
      setEditingChatId(null);
    }
  };

  // Filter chats by mode and search
  const filteredChats = chats.filter((c) => {
    const chatMode = c.mode || "general";
    const matchesMode = chatMode === activeMode;
    const matchesSearch =
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesMode && matchesSearch;
  });

  // Group chats into Pinned and Recent
  const pinnedChats = filteredChats.filter((c) => c.pinned);
  const normalChats = filteredChats.filter((c) => !c.pinned);

  return (
    <aside id="app-sidebar-nav" className={`flex h-full w-full md:w-64 shrink-0 flex-col border-r border-white/10 bg-black/30 backdrop-blur-3xl text-neutral-200 justify-between select-none ${className || ""}`}>
      
      {/* Top Brand Section */}
      <div className="flex flex-col gap-4 p-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <LogoComponent />
          <div>
            <h1 className="font-display text-sm font-semibold tracking-tight text-white flex items-center gap-1.5">
              GuptaAI
              <span className="rounded bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 text-[9px] font-mono font-medium text-indigo-400">Elite</span>
            </h1>
          </div>
        </div>

        {/* Action Button: New Chat */}
        <button
          onClick={onNewChat}
          className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-neutral-200 shadow-sm transition hover:bg-white/10 hover:border-white/20 active:scale-[0.98]"
        >
          <span className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-neutral-300" />
            New {activeMode === "general" ? "Chat" : activeMode === "business" ? "Biz Query" : activeMode === "finance" ? "Fin Plan" : activeMode === "codez" ? "Developer Chat" : "Image Prompt"}
          </span>
          <kbd className="hidden text-[10px] text-neutral-500 font-mono sm:inline-block">⌘N</kbd>
        </button>

        {/* Global Chat Search bar */}
        <div className="relative">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-neutral-500" />
          <input
            type="text"
            placeholder="Search conversation..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/25 pl-9 pr-4 py-2 text-xs text-neutral-300 placeholder-neutral-500 focus:border-white/20 focus:outline-none focus:ring-0"
          />
        </div>
      </div>

      {/* Middle Historical Recents & Navigation scroll region */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
        
        {/* Core Navigation Panels */}
        <div className="space-y-1">
          <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-neutral-500">Panels</span>
          <div className="space-y-1 px-1">
            {[
              { id: "general", label: "GuptaAI General", icon: Sparkles, badge: "AI", color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20" },
              { id: "business", label: "Business Hub", icon: Briefcase, badge: "Biz", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
              { id: "finance", label: "Finance Mode", icon: TrendingUp, badge: "Fin", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
              { id: "codez", label: "CodeZ Panel", icon: Terminal, badge: "Dev", color: "text-sky-400 bg-sky-500/10 border-sky-500/20" },
              { id: "image_gen", label: "Image Studio", icon: Image, badge: "Gen", color: "text-pink-400 bg-pink-500/10 border-pink-500/20" }
            ].map((panel) => {
              const Icon = panel.icon;
              const isActive = activeMode === panel.id;
              return (
                <button
                  key={panel.id}
                  onClick={() => onSelectMode(panel.id as ChatMode)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold tracking-tight transition duration-150 ${
                    isActive
                      ? "gupta-logo-gradient text-white font-bold shadow-[0_4px_16px_rgba(20,5,50,0.5)] border border-white/10"
                      : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`h-4.5 w-4.5 ${isActive ? "text-white animate-pulse" : "text-neutral-400"}`} />
                    {panel.label}
                  </span>
                  <span className={`rounded-md border px-1.5 py-0.5 text-[8px] font-mono leading-none ${isActive ? "text-white bg-white/15 border-white/20" : panel.color}`}>
                    {panel.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Separator line */}
        <div className="border-t border-white/5 my-2 mx-2" />

        {/* Pinned section if present */}
        {pinnedChats.length > 0 && (
          <div className="space-y-1">
            <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-neutral-500">Pinned</span>
            <div className="space-y-0.5">
              {pinnedChats.map((c) => (
                <div
                  key={c.id}
                  onContextMenu={(e) => handleContextMenu(e, c.id)}
                  onClick={() => editingChatId !== c.id && onSelectChat(c.id)}
                  className={`group relative flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 cursor-pointer transition ${
                    activeChatId === c.id
                      ? "bg-indigo-500/10 border border-indigo-500/20 text-white"
                      : "text-neutral-400 hover:bg-white/5"
                  }`}
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-neutral-500" />
                  
                  {editingChatId === c.id ? (
                    <input
                      ref={editInputRef}
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onBlur={() => handleSaveRename(c.id)}
                      onKeyDown={(e) => handleKeyDownRename(e, c.id)}
                      className="flex-1 bg-black/40 border border-white/10 rounded px-1.5 py-0.5 text-xs text-white focus:outline-none"
                    />
                  ) : (
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="text-xs font-medium truncate">{c.title}</p>
                      <p className="text-[10px] text-neutral-500 truncate mt-0.5">
                        {c.lastMessage || "No messages yet"}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Pin className="h-3 w-3 text-neutral-500" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setContextMenu({
                          visible: true,
                          x: e.clientX,
                          y: e.clientY,
                          chatId: c.id
                        });
                      }}
                      className="hidden group-hover:inline-block p-0.5 rounded text-neutral-400 hover:text-white"
                    >
                      <MoreVertical className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Regular chats section */}
        <div className="space-y-1">
          {pinnedChats.length > 0 && (
            <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-neutral-500">Recents</span>
          )}
          <div className="space-y-0.5">
            {normalChats.length === 0 && pinnedChats.length === 0 ? (
              <p className="text-center text-[11px] text-neutral-600 py-6">No conversations</p>
            ) : (
              normalChats.map((c) => (
                <div
                  key={c.id}
                  onContextMenu={(e) => handleContextMenu(e, c.id)}
                  onClick={() => editingChatId !== c.id && onSelectChat(c.id)}
                  className={`group relative flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 cursor-pointer transition ${
                    activeChatId === c.id
                      ? "bg-indigo-500/10 border border-indigo-500/20 text-white"
                      : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
                  }`}
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-neutral-500" />

                  {editingChatId === c.id ? (
                    <input
                      ref={editInputRef}
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onBlur={() => handleSaveRename(c.id)}
                      onKeyDown={(e) => handleKeyDownRename(e, c.id)}
                      className="flex-1 bg-black/40 border border-white/10 rounded px-1.5 py-0.5 text-xs text-white focus:outline-none"
                    />
                  ) : (
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="text-xs font-medium truncate">{c.title}</p>
                      <p className="text-[10px] text-neutral-500 truncate mt-0.5">
                        {c.lastMessage || "No messages yet"}
                      </p>
                    </div>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setContextMenu({
                        visible: true,
                        x: e.clientX,
                        y: e.clientY,
                        chatId: c.id
                      });
                    }}
                    className="hidden group-hover:inline-block p-0.5 rounded text-neutral-400 hover:text-white shrink-0"
                  >
                    <MoreVertical className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Profile and Options section */}
      <div id="sidebar-footer-controls" className="border-t border-white/5 bg-black/20 p-4 space-y-3.5">
        
        {/* Import/Export buttons */}
        <div className="flex gap-2">
          <label className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-1.5 text-[11px] font-medium text-neutral-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer">
            <Plus className="h-3.5 w-3.5" />
            Import (.json)
            <input type="file" accept=".json" onChange={onImportChats} className="hidden" />
          </label>
          <button
            onClick={onExportChats}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-1.5 text-[11px] font-medium text-neutral-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <FolderDown className="h-3.5 w-3.5" />
            Export Chats
          </button>
        </div>

        {/* User Card */}
        <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl p-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={userProfile.avatarUrl}
              alt="Avatar"
              className="h-8 w-8 rounded-full bg-neutral-850 border border-white/10"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{userProfile.name}</p>
              <p className="text-[10px] text-neutral-400 truncate">{userProfile.email}</p>
            </div>
          </div>
          
          <button
            onClick={onOpenSettings}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white transition-colors active:scale-95"
            title="Settings"
          >
            <Settings className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Desktop/RightClick Context Menu Overlay */}
      {contextMenu.visible && (
        <div
          ref={contextMenuRef}
          style={{ top: contextMenu.y, left: contextMenu.x }}
          className="fixed z-50 min-w-[140px] rounded-lg border border-white/10 bg-neutral-950/90 backdrop-blur-xl p-1 shadow-2xl"
        >
          <button
            onClick={() => {
              const activeChat = chats.find(c => c.id === contextMenu.chatId);
              if (activeChat) triggerRename(contextMenu.chatId, activeChat.title);
            }}
            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs text-neutral-400 hover:bg-white/5 hover:text-white transition-colors"
          >
            <Edit2 className="h-3.5 w-3.5" /> Rename
          </button>
          <button
            onClick={() => {
              onTogglePinChat(contextMenu.chatId);
              setContextMenu(prev => ({ ...prev, visible: false }));
            }}
            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs text-neutral-400 hover:bg-white/5 hover:text-white transition-colors"
          >
            <Pin className="h-3.5 w-3.5" /> {chats.find((c) => c.id === contextMenu.chatId)?.pinned ? "Unpin Chat" : "Pin Chat"}
          </button>
          <div className="my-1 border-t border-white/5" />
          <button
            onClick={() => {
              onDeleteChat(contextMenu.chatId);
              setContextMenu(prev => ({ ...prev, visible: false }));
            }}
            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
      )}
    </aside>
  );
}
