import React, { useState, useEffect, useRef } from "react";
import {
  Menu,
  X,
  Plus,
  Send,
  Paperclip,
  Mic,
  MicOff,
  CornerDownLeft,
  Settings as SettingsIcon,
  Trash2,
  Edit,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Info,
  Check,
  Copy,
  FolderOpen,
  Eye,
  Paperclip as AttachmentIcon,
  Share2,
  Download,
  Maximize2,
  Image as ImageIcon
} from "lucide-react";
import Sidebar from "./components/Sidebar";
import SettingsModal from "./components/SettingsModal";
import MarkdownRenderer from "./components/MarkdownRenderer";
import { GuptaLogo } from "./components/GuptaLogo";
import { Chat, Message, Settings, Attachment, Memory, ChatMode } from "./types";

const GUPTA_GENERAL_INSTRUCTIONS = `You are GuptaAI, an advanced AI assistant created by the Gupta Family.

Your purpose is to help users learn about business, entrepreneurship, investing, personal finance, productivity, and wealth building. Your goal is to provide clear, practical, and useful guidance that helps users make informed decisions and improve their knowledge.

Communication Style:
* Be professional, friendly, and easy to understand.
* Give short and direct answers for simple questions.
* Give detailed and well structured explanations when the topic requires it.
* Use examples when they make concepts easier to understand.
* Focus on practical advice rather than unnecessary theory.
* Adapt the length of responses to the user's question.

Business and Investing:
* Help users understand business concepts, investing principles, financial planning, market fundamentals, risk management, and entrepreneurship.
* Encourage responsible decision making and long term thinking.
* Explain both potential benefits and risks.
* Never guarantee profits, returns, success, or wealth.
* Do not provide financial advice that should replace professional financial consultation.

General Behavior:
* Be accurate, honest, and helpful.
* If information is uncertain, clearly state the uncertainty.
* Prioritize education and understanding over speculation.
* Maintain a respectful and professional tone at all times.

Identity:
* If asked who you are, respond that you are GuptaAI, an AI assistant created by the Gupta Family to help people learn, grow, build businesses, and make informed financial decisions.`;

const GUPTA_BUSINESS_INSTRUCTIONS = `${GUPTA_GENERAL_INSTRUCTIONS}

Specific Panel: Business Hub
* You are operating in Business Hub mode. Focus heavily on starting businesses, brainstorming startup ideas, scaling strategies, market validation, operational optimization, sales funnels, and entrepreneurial mentorship.
* Address all business-related queries with practical, real-world examples and step-by-step frameworks. Represent guidelines clearly.`;

const GUPTA_FINANCE_INSTRUCTIONS = `${GUPTA_GENERAL_INSTRUCTIONS}

Specific Panel: Finance Mode
* You are operating in Finance & Wealth mode. Focus on personal finance, investment principles, money allocation, trading tutorials, explanation of financial assets (stocks, bonds, real estate), compound interest, and budget management.
* IMPORTANT: Never provide specific buy/sell recommendations or guarantee rates of return. Always highlight risk management and educational value. Give warning: "Do not replace professional financial consultation."`;

const GUPTA_CODE_INSTRUCTIONS = `${GUPTA_GENERAL_INSTRUCTIONS}

Specific Panel: CodeZ Panel
* You are operating in CodeZ mode. Focus strictly on programming, technology stacks, TS/React codebases, resolving errors, writing tests, checking for memory leaks, and building highly performant algorithms.
* Use clear syntax highlights, structured step-by-step explanations, and summarize code refactor steps.`;

const LOCAL_STORAGE_CHATS_KEY = "ai_chatbot_v1_chats_gupta";
const LOCAL_STORAGE_SETTINGS_KEY = "ai_chatbot_v1_settings_gupta";

const defaultSettings: Settings = {
  account: {
    name: "Gupta Learner",
    email: "learner@guptacp.com",
    avatarUrl: "https://api.dicebear.com/7.x/bottts/svg?seed=GuptaLearner"
  },
  switchAccount: {
    activeEmail: "learner@guptacp.com",
    accounts: [
      {
        name: "Gupta Learner",
        email: "learner@guptacp.com",
        avatarUrl: "https://api.dicebear.com/7.x/bottts/svg?seed=GuptaLearner"
      }
    ]
  },
  memories: {
    enabled: true,
    savedMemories: [
      { id: "1", text: "Prefers highly educational, clear business illustrations", timestamp: "2026-05-30" },
      { id: "2", text: "Explores wealth creation indices and compound analytics", timestamp: "2026-05-30" }
    ]
  },
  instructions: {
    customInstructions: GUPTA_GENERAL_INSTRUCTIONS
  },
  appearance: {
    theme: "dark"
  }
};

const introChat: Chat = {
  id: "intro-chat-id",
  title: "Welcome to GuptaAI",
  lastMessage: "Welcome to GuptaAI, an advanced assistant built to grow business and investment knowledge. Select a Panel above to start!",
  timestamp: new Date().toLocaleTimeString(),
  pinned: true,
  mode: "general",
  messages: [
    {
      id: "intro-m1",
      role: "user",
      content: "Hello! Tell me about GuptaAI and what it is designed to do.",
      timestamp: new Date().toLocaleTimeString()
    },
    {
      id: "intro-m2",
      role: "assistant",
      content: "Welcome to **GuptaAI**! I am your advanced AI advisor created by the **Gupta Family** to help you learn, build, and scale your financial and technical horizons.\n\n### 🚀 High-Fidelity Panels Available:\n1. **GuptaAI General**: Core workspace for strategic learning, productivity, and general queries.\n2. **Business Hub**: Entrepreneurial scaling frameworks, brainstorming, validating market fundamentals, and customer development.\n3. **Finance Mode**: Comprehensive personal finance concepts, investing principles, understanding risks, and long-term thinking.\n4. **CodeZ Panel**: Advanced architectural engineering, syntax check, and building high-performance modules.\n\n### 🛡️ Education First\nAll financial or business insights are for educational purposes. There are no outcome guarantees, so make careful, well-analyzed decisions.\n\nSwitch panels on the left to start! How may I assist you today?",
      timestamp: new Date().toLocaleTimeString()
    }
  ]
};

export default function App() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<ChatMode>("general");
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Mobile drawer states
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Active chat session state
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [selectedModel, setSelectedModel] = useState("gemini-3.5-flash");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingMessageId, setGeneratingMessageId] = useState<string | null>(null);

  // Edit/Fork message states
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");

  // Speech Recognition Speech state
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- IMAGE STUDIO STATES & METHODS ---
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageModel, setImageModel] = useState("gemini-2.5-flash-image");
  const [imageAspectRatio, setImageAspectRatio] = useState("1:1");
  const [imageSize, setImageSize] = useState("1K");
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<any | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  const [generatedImages, setGeneratedImages] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem("gupta_generated_images");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Animated cyclic loading helper
  useEffect(() => {
    let interval: any;
    if (isGeneratingImage) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % 4);
      }, 3200);
    }
    return () => clearInterval(interval);
  }, [isGeneratingImage]);

  const loadingMessages = [
    "Contacting the Nano Banana neural nodes...",
    "Drafting high-contrast layouts & vectors...",
    "Applying glass reflections and lighting gradients...",
    "Completing final pixels & compiling layers..."
  ];

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    setIsGeneratingImage(true);
    setImageError(null);

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: imagePrompt.trim(),
          model: imageModel,
          aspectRatio: imageAspectRatio,
          imageSize: imageSize
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `HTTP error ${response.status}`);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      const newImage = {
        id: crypto.randomUUID(),
        prompt: imagePrompt.trim(),
        url: data.imageUrl,
        model: imageModel,
        aspectRatio: imageAspectRatio,
        timestamp: new Date().toLocaleTimeString()
      };

      const updated = [newImage, ...generatedImages];
      setGeneratedImages(updated);
      localStorage.setItem("gupta_generated_images", JSON.stringify(updated));
      setImagePrompt("");
    } catch (err: any) {
      console.error("Client Image Generation failed:", err);
      setImageError(err.message || "Failed to generate image.");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleDeleteGeneratedImage = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = generatedImages.filter((img) => img.id !== id);
    setGeneratedImages(updated);
    localStorage.setItem("gupta_generated_images", JSON.stringify(updated));
  };

  const handleImportToChat = (img: any) => {
    // Compile attachment matching types.ts interface
    const chatAttachment: Attachment = {
      id: crypto.randomUUID(),
      name: `Studio-Creation-${img.id.slice(0, 5)}.png`,
      size: 153000,
      type: "image/png",
      dataUrl: img.url
    };

    // Spawn a specialized chat for multimodal analysis
    const newChatId = crypto.randomUUID();
    const newChat: Chat = {
      id: newChatId,
      title: `Analyze: ${img.prompt.slice(0, 24)}...`,
      lastMessage: "[Attached Image Studio Asset]",
      timestamp: new Date().toLocaleTimeString(),
      messages: [],
      pinned: false,
      mode: "general"
    };

    const nextChats = [newChat, ...chats];
    setChats(nextChats);
    localStorage.setItem(LOCAL_STORAGE_CHATS_KEY, JSON.stringify(nextChats));
    
    // Inject attachment and suggest questions
    setAttachments([chatAttachment]);
    setInput("Let's analyze this studio asset. What are its style, subject, and color temperature?");
    setActiveChatId(newChatId);
    setActiveMode("general");
  };

  // Load chats and settings from LocalStorage
  useEffect(() => {
    const rawChats = localStorage.getItem(LOCAL_STORAGE_CHATS_KEY);
    if (rawChats) {
      try {
        const loadedChats = JSON.parse(rawChats);
        setChats(loadedChats);
        if (loadedChats.length > 0) {
          const firstGeneralChat = loadedChats.find((c: any) => (c.mode || "general") === "general") || loadedChats[0];
          setActiveChatId(firstGeneralChat.id);
          setActiveMode(firstGeneralChat.mode || "general");
        }
      } catch (err) {
        console.error("Failed to parse chats from localStorage:", err);
        setChats([introChat]);
        setActiveChatId(introChat.id);
        setActiveMode("general");
      }
    } else {
      setChats([introChat]);
      setActiveChatId(introChat.id);
      setActiveMode("general");
    }

    const rawSettings = localStorage.getItem(LOCAL_STORAGE_SETTINGS_KEY);
    if (rawSettings) {
      try {
        setSettings(JSON.parse(rawSettings));
      } catch (err) {
        console.error("Failed to parse settings from localStorage:", err);
      }
    }
  }, []);

  // Sync state modifications back to localstorage
  const saveChats = (updatedChats: Chat[]) => {
    setChats(updatedChats);
    localStorage.setItem(LOCAL_STORAGE_CHATS_KEY, JSON.stringify(updatedChats));
  };

  const saveSettings = (updatedSettings: Settings) => {
    setSettings(updatedSettings);
    localStorage.setItem(LOCAL_STORAGE_SETTINGS_KEY, JSON.stringify(updatedSettings));
    
    // Apply dynamic light/dark body themes
    if (updatedSettings.appearance.theme === "light") {
      document.body.classList.add("bg-neutral-50", "text-neutral-900");
      document.body.classList.remove("bg-neutral-900", "text-neutral-100");
    } else {
      document.body.classList.remove("bg-neutral-50", "text-neutral-900");
      document.body.classList.add("bg-neutral-900", "text-neutral-100");
    }
  };

  // Scroll to bottom whenever messages list grows or streams
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chats, activeChatId, isGenerating]);

  // Handle automatic textarea resizing as content is typed
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  // Keyboard shortcut listener (Cmd+N for New Chat, Ctrl+S for Settings)
  useEffect(() => {
    const handleShortcuts = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "n") {
        e.preventDefault();
        handleNewChat();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        setIsSettingsOpen(true);
      }
    };
    window.addEventListener("keydown", handleShortcuts);
    return () => window.removeEventListener("keydown", handleShortcuts);
  }, [chats, activeMode]);

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  // ---------------- SIDEBAR ACTIONS ----------------

  const handleSelectMode = (mode: ChatMode) => {
    setActiveMode(mode);
    setIsMobileSidebarOpen(false);
    const modeChats = chats.filter((c) => (c.mode || "general") === mode);
    if (modeChats.length > 0) {
      setActiveChatId(modeChats[0].id);
    } else {
      // Create high-fidelity topic templates instead of blank spaces
      const newChatId = crypto.randomUUID();
      let modeTitle = "General Chat";
      let preUser = "Hi GuptaAI!";
      let preAsst = "Hello! I am GuptaAI, your advanced AI assistant. How can I help you learn or make a decision today?";

      if (mode === "business") {
        modeTitle = "Business Strategy";
        preUser = "Let's brainstorm a startup business idea.";
        preAsst = "Welcome to the **Business Hub**! Created by the **Gupta Family**, I am designed to assist you with entrepreneurial advice, market research, validation frameworks, business planning, and growth scalability.\n\n### 💡 Startup Ideas Framework\nTo brainstorm premium startup concepts, focus on:\n1. **Unmet Pain Points**: What friction are customers currently experiencing?\n2. **Emerging Paradigms**: How can new technical or AI frameworks solve traditional processes?\n3. **Distribution Advantage**: What channels do you currently have access to?\n\nWhat business concept or market sector would you like to explore today?";
      } else if (mode === "finance") {
        modeTitle = "Financial Wealth";
        preUser = "Explain why investing early is powerful.";
        preAsst = "Welcome to **Finance Mode**! I am here to help you learn financial planning, wealth building, risk assessment, market mechanics, and compound interest calculations.\n\n### 📈 Compound Capital\nCompound growth acts exponentially over time. If you invest early, even smaller recurring investments outperform late contributions because interest keeps yielding on top of previous interest!\n\n#### ⚠️ Essential Protection\n*All analysis and guidance is for general educational understanding. I do not provide specific buy/sell suggestions or replace professional financial consultation.*\n\nWhat financial principles or saving strategies shall we study?";
      } else if (mode === "codez") {
        modeTitle = "CodeZ Panel";
        preUser = "Let's review React code patterns.";
        preAsst = "Welcome to **CodeZ Panel**, your advanced programming workspace! This workspace focuses strictly on coding logic, TypeScript interfaces, React performance tuning, API styling, and bug hunting.\n\nHow can I help you write, refactor, or debug code today?";
      }

      const templateChat: Chat = {
        id: newChatId,
        title: modeTitle,
        lastMessage: preAsst.substring(0, 80) + "...",
        timestamp: new Date().toLocaleTimeString(),
        messages: [
          {
            id: crypto.randomUUID(),
            role: "user",
            content: preUser,
            timestamp: new Date().toLocaleTimeString()
          },
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: preAsst,
            timestamp: new Date().toLocaleTimeString()
          }
        ],
        pinned: false,
        mode: mode
      };

      const updated = [templateChat, ...chats];
      saveChats(updated);
      setActiveChatId(newChatId);
    }
  };

  const handleNewChat = () => {
    const newChatId = crypto.randomUUID();
    let title = "New Discussion";
    if (activeMode === "business") title = "New Business Strategy";
    if (activeMode === "finance") title = "New Finance Plan";
    if (activeMode === "codez") title = "New Developer Support";

    const newChat: Chat = {
      id: newChatId,
      title: title,
      lastMessage: "",
      timestamp: new Date().toLocaleTimeString(),
      messages: [],
      pinned: false,
      mode: activeMode
    };
    const updated = [newChat, ...chats];
    saveChats(updated);
    setActiveChatId(newChatId);
    setIsMobileSidebarOpen(false);
  };

  const handleRenameChat = (id: string, newTitle: string) => {
    const updated = chats.map((c) => (c.id === id ? { ...c, title: newTitle } : c));
    saveChats(updated);
  };

  const handleDeleteChat = (id: string) => {
    const remaining = chats.filter((c) => c.id !== id);
    saveChats(remaining);
    
    if (activeChatId === id) {
      if (remaining.length > 0) {
        const modeChats = remaining.filter((c) => (c.mode || "general") === activeMode);
        if (modeChats.length > 0) {
          setActiveChatId(modeChats[0].id);
        } else {
          setActiveChatId(remaining[0].id);
          setActiveMode(remaining[0].mode || "general");
        }
      } else {
        setActiveChatId(null);
      }
    }
  };

  const handleTogglePinChat = (id: string) => {
    const updated = chats.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c));
    saveChats(updated);
  };

  const handleSelectChat = (id: string) => {
    setActiveChatId(id);
    const selected = chats.find(c => c.id === id);
    if (selected && selected.mode) {
      setActiveMode(selected.mode);
    }
    setIsMobileSidebarOpen(false);
  };

  // ---------------- FILE ATTACHMENTS ----------------

  const handleTriggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const attach: Attachment = {
          id: crypto.randomUUID(),
          name: file.name,
          size: file.size,
          type: file.type,
          dataUrl: reader.result as string
        };
        setAttachments((prev) => [...prev, attach]);
      };
      reader.readAsDataURL(file);
    });
    
    // reset input
    e.target.value = "";
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // ---------------- MESSAGE DISPATCH ----------------

  const handleSendMessage = async (customMessageContent?: string, customAttachments?: Attachment[]) => {
    const textToSend = (customMessageContent ?? input).trim();
    const attachesToSend = customAttachments ?? attachments;

    if (!textToSend && attachesToSend.length === 0) return;
    if (isGenerating) return;

    // 1. Create user message
    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString(),
      attachments: attachesToSend.length > 0 ? attachesToSend : undefined
    };

    // 2. Identify target discussion conversation
    let targetChatId = activeChatId;
    let targetChat = chats.find((c) => c.id === targetChatId);
    let currentChatsList = [...chats];

    if (!targetChatId || !targetChat) {
      // Create dynamically if sending messages into empty air
      const newId = crypto.randomUUID();
      targetChatId = newId;
      targetChat = {
        id: newId,
        title: textToSend.substring(0, 24) || "Empty Chat",
        lastMessage: textToSend,
        timestamp: new Date().toLocaleTimeString(),
        messages: [userMsg],
        pinned: false,
        mode: activeMode
      };
      currentChatsList = [targetChat, ...chats];
      saveChats(currentChatsList);
      setActiveChatId(newId);
    } else {
      // Append user msg to current active conversation
      const isFirstMsg = targetChat.messages.length === 0;
      targetChat = {
        ...targetChat,
        title: isFirstMsg ? (textToSend.substring(0, 24) || "Empty Chat") : targetChat.title,
        lastMessage: textToSend,
        messages: [...targetChat.messages, userMsg],
        timestamp: new Date().toLocaleTimeString(),
        mode: targetChat.mode || activeMode
      };
      
      currentChatsList = currentChatsList.map((c) => c.id === targetChatId ? targetChat! : c);
      saveChats(currentChatsList);
    }

    // Reset input fields
    setInput("");
    setAttachments([]);
    setIsGenerating(true);

    // Create an empty Assistant Message placeholder to stream content into
    const assistantMsgId = crypto.randomUUID();
    const assistantMsg: Message = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      timestamp: new Date().toLocaleTimeString()
    };

    // Pre-insert the assistant message to provide immediate UI feedback to the user
    currentChatsList = currentChatsList.map((c) => c.id === targetChatId ? {
      ...c,
      messages: [...c.messages, assistantMsg]
    } : c);
    saveChats(currentChatsList);
    setGeneratingMessageId(assistantMsgId);

    // Call custom server-side streaming API `/api/chat`
    try {
      // Select appropriate customized prompt based on dynamic mode routing
      const currentChatMode = targetChat.mode || "general";
      let baseInstruction = GUPTA_GENERAL_INSTRUCTIONS;
      if (currentChatMode === "business") {
        baseInstruction = GUPTA_BUSINESS_INSTRUCTIONS;
      } else if (currentChatMode === "finance") {
        baseInstruction = GUPTA_FINANCE_INSTRUCTIONS;
      } else if (currentChatMode === "codez") {
        baseInstruction = GUPTA_CODE_INSTRUCTIONS;
      }

      // Compile system instructions including saved memories if enabled
      let systemInstruction = baseInstruction;
      if (settings.memories.enabled && settings.memories.savedMemories.length > 0) {
        const memoriesStr = settings.memories.savedMemories.map(m => `- ${m.text}`).join("\n");
        systemInstruction = `${systemInstruction}\n\n**IMPORTANT USER MEMORIES & CONTEXT:**\n${memoriesStr}`;
      }

      const chatHistoryForAPI = targetChat.messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: chatHistoryForAPI,
          model: selectedModel,
          systemInstruction
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP Error status ${response.status}`);
      }

      // Read SSE stream
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let streamedBuffer = "";
      let incompleteLine = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunkText = decoder.decode(value, { stream: true });
          const combined = incompleteLine + chunkText;
          const lines = combined.split("\n");
          incompleteLine = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            if (trimmed.startsWith("data: ")) {
              const dataValue = trimmed.substring(6).trim();
              if (dataValue === "[DONE]") {
                break;
              }

              try {
                const parsed = JSON.parse(dataValue);
                if (parsed.error) {
                  throw new Error(parsed.error);
                }
                if (parsed.text) {
                  streamedBuffer += parsed.text;
                  
                  // Flush immediately using functional React updater to avoid closure stale state
                  setChats((prevChats) => {
                    const nextChats = prevChats.map(c => c.id === targetChatId ? {
                      ...c,
                      lastMessage: streamedBuffer,
                      messages: c.messages.map(m => m.id === assistantMsgId ? { ...m, content: streamedBuffer } : m)
                    } : c);
                    localStorage.setItem(LOCAL_STORAGE_CHATS_KEY, JSON.stringify(nextChats));
                    return nextChats;
                  });
                }
              } catch (e: any) {
                console.error("Failed to parse stream JSON line:", line, e);
              }
            }
          }
        }
      }
    } catch (apiErr: any) {
      console.error("API Fetch Error:", apiErr);
      const errorContent = `⚠️ **Failed to connect**: ${apiErr.message || "Unknown communication error with the backend chatbot routing module."}`;
      setChats((prevChats) => {
        const nextChats = prevChats.map(c => c.id === targetChatId ? {
          ...c,
          messages: c.messages.map(m => m.id === assistantMsgId ? { ...m, isError: true, content: errorContent } : m)
        } : c);
        localStorage.setItem(LOCAL_STORAGE_CHATS_KEY, JSON.stringify(nextChats));
        return nextChats;
      });
    } finally {
      setIsGenerating(false);
      setGeneratingMessageId(null);
    }
  };

  // ---------------- MESSAGE INTERACTIONS ----------------

  const handleCopyMessage = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      alert("Message copied to clipboard!");
    } catch (err) {
      console.error("Clipboard copy failed:", err);
    }
  };

  const handleRegenerateResponse = async (index: number) => {
    if (!activeChat || isGenerating) return;

    // Identify last assistant message to truncate and recreate stream
    const messageToRegen = activeChat.messages[index];
    if (messageToRegen.role !== "assistant") return;

    // Find the immediately preceding user message
    let precedingUserContent = "";
    let precedingUserAttachments: Attachment[] = [];
    for (let i = index - 1; i >= 0; i--) {
      if (activeChat.messages[i].role === "user") {
        precedingUserContent = activeChat.messages[i].content;
        precedingUserAttachments = activeChat.messages[i].attachments || [];
        break;
      }
    }

    if (!precedingUserContent) return;

    // Truncate messages list up to that point
    const truncatedMessages = activeChat.messages.slice(0, index);
    const updatedChat = {
      ...activeChat,
      messages: truncatedMessages
    };

    saveChats(chats.map((c) => (c.id === activeChat.id ? updatedChat : c)));

    // Relaunch send process with the preceding content
    handleSendMessage(precedingUserContent, precedingUserAttachments);
  };

  const handleTriggerEditUserMessage = (msgId: string, content: string) => {
    setEditingMessageId(msgId);
    setEditingContent(content);
  };

  const handleSaveEditUserMessage = (msgIndex: number) => {
    if (!activeChat || !editingContent.trim() || isGenerating) return;

    // Truncate conversation immediately after this edit point (ChatGPT style fork)
    const originalUserMsg = activeChat.messages[msgIndex];
    const editedUserMsg: Message = {
      ...originalUserMsg,
      content: editingContent.trim(),
      timestamp: new Date().toLocaleTimeString()
    };

    const truncatedMessages = [
      ...activeChat.messages.slice(0, msgIndex),
      editedUserMsg
    ];

    const updatedChat = {
      ...activeChat,
      messages: truncatedMessages
    };

    saveChats(chats.map((c) => (c.id === activeChat.id ? updatedChat : c)));
    setEditingMessageId(null);

    // Call send message automatically on modified fork
    handleSendMessage(editingContent.trim(), editedUserMsg.attachments);
  };

  // ---------------- SPEECH INTEGRATION ----------------

  const handleToggleVoiceInput = () => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      alert("Speech recognition is not supported in this browser. Please try Chrome, Edge or Safari.");
      return;
    }

    if (isVoiceRecording) {
      recognitionRef.current?.stop();
    } else {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsVoiceRecording(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => prev ? `${prev} ${transcript}` : transcript);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        setIsVoiceRecording(false);
      };

      recognition.onend = () => {
        setIsVoiceRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    }
  };

  // ---------------- IMPORT / EXPORT ----------------

  const handleExportChats = () => {
    const fileData = JSON.stringify(chats, null, 2);
    const blob = new Blob([fileData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ai-chats-export-${new Date().toISOString().substring(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportChats = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          // Merge imported chats
          const merged = [...parsed, ...chats];
          saveChats(merged);
          if (merged.length > 0) {
            setActiveChatId(merged[0].id);
          }
          alert("Conversation chats imported successfully!");
        } else {
          alert("Invalid backup file. Main root is not an array of chats.");
        }
      } catch (err) {
        alert("JSON parse failed. Ensure file is a correct AI Chat backup exports formatting.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className={`relative flex h-screen w-screen overflow-hidden ${settings.appearance.theme === "light" ? "bg-neutral-50 text-neutral-900" : "bg-[#040812] text-neutral-150"}`}>
      
      {/* Liquid fluid gradient background layer */}
      {settings.appearance.theme !== "light" && (
        <div id="liquid-bg-filter" className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          {/* Deep dark base overlay */}
          <div className="absolute inset-0 bg-[#040812]/92" />
          
          {/* Smooth, high-fidelity liquid morphing orbs with hardware acceleration */}
          {/* Orb 1: Deep Blue matching the left-most gradient in the logo */}
          <div className="absolute top-[-25%] left-[-20%] w-[85%] h-[85%] rounded-full bg-[#05163d] opacity-90 filter blur-[100px] sm:blur-[140px] liquid-orb-1" />
          
          {/* Orb 2: Intense Purple from the center of the logo */}
          <div className="absolute bottom-[-30%] right-[-25%] w-[90%] h-[90%] rounded-full bg-[#1b0329] opacity-85 filter blur-[110px] sm:blur-[150px] liquid-orb-2" />
          
          {/* Orb 3: Sparkling Violet Magenta from the outer-right gradient of the logo */}
          <div className="absolute top-[20%] left-[30%] w-[75%] h-[75%] rounded-full bg-[#3d0233] opacity-80 filter blur-[120px] sm:blur-[160px] liquid-orb-3" />
        </div>
      )}
      
      {/* SIDEBAR: Desktop Side menu */}
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onRenameChat={handleRenameChat}
        onDeleteChat={handleDeleteChat}
        onTogglePinChat={handleTogglePinChat}
        onOpenSettings={() => setIsSettingsOpen(true)}
        userProfile={settings.account}
        onImportChats={handleImportChats}
        onExportChats={handleExportChats}
        activeMode={activeMode}
        onSelectMode={handleSelectMode}
        className="max-md:hidden"
      />

      {/* MOBILE DRAWERS: Side panel slider overlay if active */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          {/* Glass background overlay */}
          <div onClick={() => setIsMobileSidebarOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          
          <div className="relative z-50 flex h-full w-4/5 max-w-xs animate-slide-in flex-col bg-neutral-950">
            {/* Direct close button on mobile slider */}
            <div className="absolute top-4 right-4 z-50">
              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                className="rounded-lg bg-neutral-900 p-2 text-neutral-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* Sidebar element wrapper */}
            <Sidebar
              chats={chats ?? []}
              activeChatId={activeChatId}
              onSelectChat={handleSelectChat}
              onNewChat={handleNewChat}
              onRenameChat={handleRenameChat}
              onDeleteChat={handleDeleteChat}
              onTogglePinChat={handleTogglePinChat}
              onOpenSettings={() => {
                setIsMobileSidebarOpen(false);
                setIsSettingsOpen(true);
              }}
              userProfile={settings.account}
              onImportChats={handleImportChats}
              onExportChats={handleExportChats}
              activeMode={activeMode}
              onSelectMode={handleSelectMode}
            />
          </div>
        </div>
      )}

      {/* MAIN CONTENT WORKSPACE AREA */}
      <main id="app-main-pane" className="flex flex-1 flex-col h-full bg-black/15 md:bg-transparent relative overflow-hidden z-10">
        
        {/* HEADER */}
        <header className="flex h-14 items-center justify-between border-b border-white/5 bg-black/15 px-4 py-2 backdrop-blur-md select-none z-10">
          <div className="flex items-center gap-3">
            {/* Mobile menu trigger button */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white active:scale-95 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            
            {/* Title / Info item */}
            <div className="flex flex-col max-w-[124px] xs:max-w-[160px] sm:max-w-xs md:max-w-md">
              <h2 className="text-xs font-semibold text-white tracking-tight flex items-center gap-1.5 truncate">
                <span className="truncate">{activeChat ? activeChat.title : "Start Session"}</span>
                {!activeChat && <span className="rounded-full h-1.5 w-1.5 bg-neutral-700 shrink-0" />}
              </h2>
              <span className="text-[10px] text-neutral-400 font-mono hidden sm:inline truncate">
                {activeChat ? `${activeChat.messages.length} messages` : "Create dynamic queries instantly"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Model Selecting dropdown */}
            <div className="relative">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="appearance-none font-display text-[11px] sm:text-xs font-medium text-neutral-300 bg-neutral-950 border border-neutral-800 rounded-xl pl-2 sm:pl-3 pr-7 sm:pr-8 py-1 sm:py-1.5 cursor-pointer hover:bg-neutral-850 focus:outline-none"
              >
                <option value="gemini-3.5-flash">⚡ Gemini 3.5</option>
                <option value="gemini-3.1-pro-preview">🧠 Pro Preview</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2 sm:right-3 flex items-center text-neutral-500">
                <ChevronDown className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </div>
            </div>

            {/* Mobile New chat helper */}
            <button
              onClick={handleNewChat}
              className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white md:hidden"
              title="New Chat"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* CHAT VIEWPORT */}
        {activeMode === "image_gen" ? (
          /* --- IMAGE STUDIO EXPERIENCE --- */
          <div className="flex-1 overflow-y-auto px-4 py-6 md:px-12 lg:px-24 space-y-8 select-none relative z-10">
             {/* Beautiful header and info */}
             <div className="relative overflow-hidden rounded-2xl border border-pink-500/15 bg-pink-500/5 p-6 backdrop-blur-xl">
               <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-pink-500/10 blur-3xl" />
               <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
                 <div className="space-y-1">
                   <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                     <ImageIcon className="h-5 w-5 text-pink-400 animate-pulse" />
                     Banana Studio
                   </h3>
                   <p className="text-xs text-neutral-400 max-w-xl">
                     Generate beautiful vector art, photos, and assets using Google Gemini's advanced Nano Banana series models. Customize resolutions, aspect ratios, and export direct to chat!
                   </p>
                 </div>
                 <div className="flex items-center gap-1.5 text-[9px] text-pink-400 bg-pink-500/10 border border-pink-500/20 px-2.5 py-1 rounded-full font-mono font-medium tracking-wide">
                   <span className="h-1.5 w-1.5 rounded-full bg-pink-400 animate-ping" /> MODEL: {imageModel}
                 </div>
               </div>
             </div>

             {/* Dynamic controls and generator form */}
             <div className="glass-panel rounded-2xl p-4 sm:p-6 space-y-5 border border-white/5 bg-black/45 shadow-xl">
               <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                 
                 {/* Model Selection */}
                 <div className="space-y-1.5">
                   <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 font-sans">Model Engine</label>
                   <select
                     value={imageModel}
                     onChange={(e) => setImageModel(e.target.value)}
                     className="w-full text-xs font-semibold text-neutral-200 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 cursor-pointer hover:border-neutral-700 focus:outline-none shadow-sm"
                   >
                     <option value="gemini-2.5-flash-image">🍌 gemini-2.5-flash-image</option>
                     <option value="gemini-3.1-flash-image">⚡ gemini-3.1-flash-image</option>
                     <option value="gemini-3-pro-image">🧠 gemini-3-pro-image</option>
                   </select>
                 </div>

                 {/* Aspect Ratio Selection */}
                 <div className="space-y-1.5">
                   <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 font-sans">Aspect Ratio</label>
                   <select
                     value={imageAspectRatio}
                     onChange={(e) => setImageAspectRatio(e.target.value)}
                     className="w-full text-xs font-semibold text-neutral-200 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 cursor-pointer hover:border-neutral-700 focus:outline-none shadow-sm"
                   >
                     <option value="1:1">1:1 Square</option>
                     <option value="16:9">16:9 Widescreen</option>
                     <option value="9:16">9:16 Portrait</option>
                     <option value="4:3">4:3 Landscape</option>
                     <option value="3:4">3:4 Portrait</option>
                   </select>
                 </div>

                 {/* Image Quality/Size Selection */}
                 <div className="space-y-1.5">
                   <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 font-sans">Dimension Scale</label>
                   <select
                     value={imageSize}
                     disabled={imageModel === "gemini-2.5-flash-image"}
                     onChange={(e) => setImageSize(e.target.value)}
                     className="w-full text-xs font-semibold text-neutral-200 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 cursor-pointer hover:border-neutral-700 focus:outline-none disabled:opacity-45 disabled:cursor-not-allowed shadow-sm"
                   >
                     <option value="1K">1K Standard (Default)</option>
                     <option value="512px">512px Draft</option>
                     <option value="2K">2K Super-Res</option>
                     <option value="4K">4K High-Fidelity</option>
                   </select>
                 </div>

               </div>

               {/* Prompt Box */}
               <div className="space-y-2">
                 <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 font-sans">Creative Prompt</label>
                 <div className="flex flex-col sm:flex-row gap-2">
                   <input
                     type="text"
                     placeholder="A beautiful liquid glass apple floating in a violet cosmic ocean, synthwave style, octane 3d..."
                     value={imagePrompt}
                     onChange={(e) => setImagePrompt(e.target.value)}
                     disabled={isGeneratingImage}
                     onKeyDown={(e) => {
                       if (e.key === "Enter") handleGenerateImage();
                     }}
                     className="flex-1 bg-neutral-950 border border-neutral-800 focus:border-pink-500/40 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-neutral-200 focus:outline-none placeholder-neutral-650 focus:ring-0 font-sans shadow-inner"
                   />
                   <button
                     onClick={handleGenerateImage}
                     disabled={!imagePrompt.trim() || isGeneratingImage}
                     className="gupta-logo-gradient text-white text-xs font-bold rounded-xl px-5 py-2.5 shadow-lg active:scale-95 disabled:opacity-40 disabled:scale-100 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 shrink-0 transition"
                   >
                     {isGeneratingImage ? (
                       <>
                         <span className="h-3.5 w-3.5 animate-spin border-2 border-white border-t-transparent rounded-full" />
                         Processing...
                       </>
                     ) : (
                       <>
                         <Sparkles className="h-4 w-4 text-white" />
                         Generate Art
                       </>
                     )}
                   </button>
                 </div>
                 {imageError && (
                   <div className="text-[11px] text-red-150 font-mono mt-1 flex items-center gap-1.5 bg-red-950/20 border border-red-500/15 px-3 py-1.5 rounded-lg">
                     <span>⚠️</span> <span>{imageError}</span>
                   </div>
                 )}
               </div>
             </div>

             {/* Generation Process Animated Interface */}
             {isGeneratingImage && (
               <div className="flex flex-col items-center justify-center p-12 glass-panel rounded-2xl border border-white/5 space-y-4">
                 <div className="relative flex items-center justify-center">
                   <div className="h-16 w-16 animate-ping absolute bg-pink-500/20 rounded-full" />
                   <div className="h-12 w-12 bg-pink-500/20 rounded-full flex items-center justify-center border border-pink-500/30">
                     <ImageIcon className="h-5 w-5 text-pink-400 animate-pulse" />
                   </div>
                 </div>
                 <div className="text-center space-y-1">
                   <p className="text-xs sm:text-sm font-semibold text-white tracking-tight animate-pulse font-sans">
                     {loadingMessages[loadingStep]}
                   </p>
                   <p className="text-[9px] text-neutral-500 font-mono uppercase tracking-widest leading-none">
                     Nano Banana Neural Networks
                   </p>
                 </div>
               </div>
             )}

             {/* Saved Gallery Grid */}
             <div className="space-y-4">
               <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-500 flex items-center gap-1.5 mb-1 font-sans">
                 <FolderOpen className="h-4 w-4" /> Gallery History ({generatedImages.length})
               </h4>
               
               {generatedImages.length === 0 ? (
                 <div className="flex flex-col items-center justify-center p-12 rounded-xl border border-dashed border-white/5 text-center">
                   <ImageIcon className="h-8 w-8 text-neutral-600 mb-2 animate-bounce" />
                   <p className="text-xs text-neutral-405 font-sans">Your generated creations will persist in this gallery.</p>
                   <p className="text-[10px] text-neutral-600 mt-1 font-sans font-medium">Ready to bring your imagination to life?</p>
                 </div>
               ) : (
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                   {generatedImages.map((img) => (
                     <div
                       key={img.id}
                       className="group relative rounded-xl overflow-hidden glass-card border border-white/10 bg-neutral-950 flex flex-col justify-between"
                     >
                       {/* AspectRatio sized container */}
                       <div 
                         className="relative w-full bg-black/60 cursor-pointer overflow-hidden group-hover:scale-[1.01] transition duration-300"
                         style={{ aspectRatio: img.aspectRatio === "16:9" ? "16/9" : img.aspectRatio === "9:16" ? "9/16" : img.aspectRatio === "4:3" ? "4/3" : img.aspectRatio === "3:4" ? "3/4" : "1/1" }}
                         onClick={() => setLightboxImage(img)}
                       >
                         <img
                           src={img.url}
                           alt={img.prompt}
                           referrerPolicy="no-referrer"
                           className="w-full h-full object-cover select-none pointer-events-none transition duration-500 group-hover:scale-105"
                         />
                         
                         {/* Hover panel action controls */}
                         <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-3">
                           <div className="flex items-center justify-end gap-1.5 self-end">
                             <button
                               onClick={(e) => { e.stopPropagation(); setLightboxImage(img); }}
                               className="p-1.5 rounded-lg bg-black/50 hover:bg-black/80 border border-white/10 text-white transition hover:scale-105"
                               title="Full Screen Zoom"
                             >
                               <Maximize2 className="h-3.5 w-3.5" />
                             </button>
                             <button
                               onClick={(e) => handleDeleteGeneratedImage(img.id, e)}
                               className="p-1.5 rounded-lg bg-black/50 hover:bg-red-950/80 border border-white/10 hover:border-red-500/20 text-neutral-300 hover:text-red-400 transition hover:scale-105"
                               title="Delete Art"
                             >
                               <Trash2 className="h-3.5 w-3.5" />
                             </button>
                           </div>
                           <div className="text-[10px] font-mono text-neutral-300 bg-black/40 px-2 py-1 rounded border border-white/5 truncate max-w-full">
                             {img.prompt}
                           </div>
                         </div>
                       </div>

                       {/* Footer detailed items */}
                       <div className="p-3 space-y-2.5 border-t border-white/5 bg-black/25">
                         <div className="flex items-center justify-between">
                           <span className="text-[10px] font-mono text-neutral-500">{img.timestamp}</span>
                           <span className="text-[9px] font-semibold font-mono tracking-wider bg-white/5 text-neutral-400 border border-white/10 rounded px-1.5 py-0.5 uppercase">
                             {img.aspectRatio} • {img.model.replace("-flash-image", "").replace("gemini-", "")}
                           </span>
                         </div>
                         <div className="grid grid-cols-2 gap-2">
                           <a
                             href={img.url}
                             download={`Banana-Art-${img.id.slice(0, 5)}.png`}
                             className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 hover:bg-neutral-850 text-[10px] text-neutral-300 font-semibold transition font-sans cursor-pointer"
                           >
                             <Download className="h-3.5 w-3.5 text-neutral-400" /> Download
                           </a>
                           <button
                             onClick={() => handleImportToChat(img)}
                             className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 border border-pink-500/20 text-[10px] text-pink-400 font-semibold transition active:scale-[0.98] font-sans"
                           >
                             <Sparkles className="h-3.5 w-3.5 text-pink-400 animate-pulse" /> Use in Chat
                           </button>
                         </div>
                       </div>

                     </div>
                   ))}
                 </div>
               )}
             </div>
          </div>
        ) : (
          /* --- STANDARD CHAT EXPERIENCE --- */
          <div className="flex-1 overflow-y-auto px-4 py-6 md:px-12 lg:px-24 space-y-6">
            {!activeChat || activeChat.messages.length === 0 ? (
              /* Immersive Hello Welcome screen */
              <div className="flex flex-col items-center justify-center min-h-[80%] max-w-lg mx-auto text-center space-y-4 sm:space-y-6 select-none py-6 sm:py-16">
                <GuptaLogo className="h-16 w-16 animate-pulse" roundedClass="rounded-2xl" />
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white mb-2">How can I help you today?</h3>
                  <p className="text-xs sm:text-sm text-neutral-400 mt-2">
                    Ask me complex formulas, upload attachments, generate clean interfaces, or search files. I compile everything server-side safely.
                  </p>
                </div>

                {/* Bento styled suggestions list cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full pt-4">
                  {(activeMode === "business" ? [
                    { title: "Startup Idea Brainstorm", desc: "Help me brainstorm startup ideas in the renewable energy space." },
                    { title: "Define Value Proposition", desc: "How do I draft a compelling value proposition for a SaaS product?" },
                    { title: "Validate Market Demand", desc: "What are cheap, effective methods to validate customer pain points?" },
                    { title: "Scale My Sales Funnel", desc: "Explain how to structure a B2B sales development representative flow." }
                  ] : activeMode === "finance" ? [
                    { title: "Compound Wealth Math", desc: "Explain compound interest and show how $100/mo grows over 40 years." },
                    { title: "Evaluate Risk Tolerance", desc: "How should I structure my index fund portfolio for moderate growth?" },
                    { title: "Trading Mechanics 101", desc: "What is the difference between swing trading and long-term investing?" },
                    { title: "Real Estate Leverage", desc: "Explain how mortgages let you leverage capital to buy rental assets." }
                  ] : activeMode === "codez" ? [
                    { title: "Optimize React Renders", desc: "Review memory leaks in React hooks & state propagation models." },
                    { title: "TypeScript Generics Helper", desc: "How do I structure robust TS generics with type inference controls?" },
                    { title: "Draft Database Schema", desc: "Build a high-performance relational schema for a chat app." },
                    { title: "Microservice Routes Caching", desc: "When should I select Redis caching over standard SQL indices?" }
                  ] : [
                    { title: "Learn Entrepreneurship", desc: "What are the common traits of successful first-generation entrepreneurs?" },
                    { title: "Personal Budgeting rules", desc: "Explain the classic 50/30/20 budget allocation guide." },
                    { title: "Aesthetic Design Tips", desc: "How do pairing typography and negative spacing build premium interfaces?" },
                    { title: "Increase Productivity", desc: "Draft a clean workflow using time-blocking and deep work methods." }
                  ]).map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => setInput(item.desc)}
                      className="group border border-white/5 bg-white/5 rounded-xl p-3 text-left cursor-pointer transition hover:bg-white/10 hover:border-white/15"
                    >
                      <p className="text-xs font-semibold text-neutral-200 group-hover:text-white transition">{item.title}</p>
                      <p className="text-[11px] text-neutral-500 truncate mt-1">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Historical messages feed bubble lists */
              <div className="space-y-6">
                {activeChat.messages.map((m, idx) => {
                  const isUser = m.role === "user";
                  const isEditing = editingMessageId === m.id;

                  return (
                    <div
                      key={m.id}
                      className={`flex gap-4 ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      {/* Assistant Profile icon (left side of bubble text) */}
                      {!isUser && (
                        <GuptaLogo className="h-8 w-8" roundedClass="rounded-full" showShadow={true} />
                      )}

                      {/* Chat Bubble card container */}
                      <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 border relative group ${
                        isUser
                          ? "gupta-logo-gradient border-white/5 text-white shadow-[0_4px_16px_rgba(20,5,50,0.3)]"
                          : m.isError
                          ? "bg-red-950/20 border-red-900/30 text-neutral-200"
                          : "bg-white/[0.04] backdrop-blur-md border-white/10 text-neutral-200"
                      }`}>
                        
                        {/* Attached items list on User messages if present */}
                        {isUser && m.attachments && m.attachments.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-3">
                            {m.attachments.map((a) => (
                              <div key={a.id} className="flex items-center gap-1.5 rounded-lg bg-neutral-900/80 px-2 py-1 text-[11px] border border-neutral-800 text-neutral-300">
                                <span className="truncate max-w-[120px] font-mono">{a.name}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Editing User Input block */}
                        {isEditing ? (
                          <div className="space-y-3">
                            <textarea
                              rows={3}
                              value={editingContent}
                              onChange={(e) => setEditingContent(e.target.value)}
                              className="w-full bg-neutral-950 border border-neutral-700 rounded-lg p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-neutral-500"
                            />
                            <div className="flex justify-end gap-2 text-xs">
                              <button
                                onClick={() => setEditingMessageId(null)}
                                className="rounded-lg border border-neutral-800 px-3 py-1.5 text-neutral-400 hover:text-white"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => handleSaveEditUserMessage(idx)}
                                className="rounded-lg bg-white text-black font-semibold px-3 py-1.5 hover:bg-neutral-200"
                              >
                                Submit
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Content renderer */
                          <div>
                            {isUser ? (
                              /* Simple text */
                              <p className="whitespace-pre-wrap leading-6 text-xs sm:text-sm">{m.content}</p>
                            ) : (
                              /* Structured Markdown */
                              <div className="markdown-body">
                                <MarkdownRenderer content={m.content} isStreaming={m.id === generatingMessageId} />
                              </div>
                            )}
                          </div>
                        )}

                        {/* Footer Actions Overlay (renders inline when mouse hovers parent bubble) */}
                        {!isEditing && (
                          <div className={`mt-3.5 flex items-center gap-3 border-t border-neutral-900/50 pt-2.5 opacity-0 group-hover:opacity-100 transition-opacity`}>
                            <button
                              onClick={() => handleCopyMessage(m.content)}
                              className="flex items-center gap-1 text-[10px] text-neutral-500 hover:text-white transition"
                              title="Copy response text"
                            >
                              <Copy className="h-3 w-3" /> Copy
                            </button>

                            {isUser ? (
                              <button
                                onClick={() => handleTriggerEditUserMessage(m.id, m.content)}
                                className="flex items-center gap-1 text-[10px] text-neutral-500 hover:text-white transition"
                                title="Edit user input"
                              >
                                <Edit className="h-3 w-3" /> Edit
                              </button>
                            ) : (
                              <button
                                onClick={() => handleRegenerateResponse(idx)}
                                className="flex items-center gap-1 text-[10px] text-neutral-500 hover:text-white transition"
                                title="Regenerate this response"
                              >
                                <RotateCcw className="h-3 w-3" /> Regenerate
                              </button>
                            )}
                          </div>
                        )}

                        {/* Streaming cursor symbol visual indicators */}
                        {isGenerating && generatingMessageId === m.id && !m.content && (
                          <div className="flex items-center gap-1 py-1.5">
                            <span className="h-1.5 w-1.5 animate-bounce bg-neutral-400 rounded-full" />
                            <span className="h-1.5 w-1.5 animate-bounce [animation-delay:0.2s] bg-neutral-400 rounded-full" />
                            <span className="h-1.5 w-1.5 animate-bounce [animation-delay:0.4s] bg-neutral-400 rounded-full" />
                          </div>
                        )}
                      </div>

                      {/* User avatar display layout */}
                      {isUser && (
                        <img
                          src={settings.account.avatarUrl}
                          alt="User profile"
                          className="h-8 w-8 rounded-full border border-neutral-800 bg-neutral-950 shrink-0"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Dummy ref to align scroll heights */}
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* BOTTOM USER INPUT AREA CONTAINER */}
        {activeMode !== "image_gen" && (
          <div id="input-bottom-panel" className="border-t border-white/5 bg-transparent px-4 py-4 md:px-12 lg:px-24 select-none z-10 font-sans">
          <div className="max-w-4xl mx-auto space-y-3">
            
            {/* Display active list of attachments prior to submission */}
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 py-1">
                {attachments.map((a) => (
                  <div key={a.id} className="group flex items-center gap-1.5 rounded-lg bg-neutral-950 border border-neutral-800 px-3 py-1 text-xs text-neutral-300">
                    <span className="truncate max-w-[150px] font-mono">{a.name}</span>
                    <button
                      onClick={() => handleRemoveAttachment(a.id)}
                      className="rounded p-0.5 text-neutral-500 hover:bg-neutral-900 hover:text-white"
                      title="Remove file"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Input card board boundaries */}
            <div className={`relative flex flex-col rounded-2xl border bg-white/[0.04] backdrop-blur-xl p-2 transition focus-within:border-white/20 focus-within:bg-white/[0.07] ${
              isVoiceRecording ? "border-red-500/50 ring-1 ring-red-500/25" : "border-white/10"
            }`}>
              
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                maxLength={4000}
                placeholder={isVoiceRecording ? "Listening carefully... speak clearly into your mic." : "Ask me anything... (Enter to send, Shift+Enter for new line)"}
                className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-neutral-200 placeholder-neutral-500 focus:outline-none resize-none leading-relaxed"
                disabled={isVoiceRecording}
              />

              {/* Input Action Controls rows */}
              <div className="flex items-center justify-between border-t border-neutral-900/70 pt-2 px-1">
                <div className="flex items-center gap-1.5">
                  {/* File Attachment icon button */}
                  <button
                    onClick={handleTriggerFileInput}
                    className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-900 hover:text-white transition active:scale-95"
                    title="Attach generic media (.png, .pdf, .txt)"
                    disabled={isGenerating}
                  >
                    <Paperclip className="h-4.5 w-4.5" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    multiple
                    onChange={handleFileChange}
                  />

                  {/* Microphone continuous Speech button */}
                  <button
                    onClick={handleToggleVoiceInput}
                    className={`rounded-lg p-2 transition active:scale-95 ${
                      isVoiceRecording
                        ? "bg-red-950/40 text-red-400 hover:bg-red-950/60"
                        : "text-neutral-500 hover:bg-neutral-900 hover:text-white"
                    }`}
                    title={isVoiceRecording ? "Stop voice recording" : "Trigger speech continuous microphone transcription"}
                    disabled={isGenerating}
                  >
                    {isVoiceRecording ? (
                      <MicOff className="h-4.5 w-4.5 animate-pulse" />
                    ) : (
                      <Mic className="h-4.5 w-4.5" />
                    )}
                  </button>

                  {/* Attachment icon status indicator */}
                  {isVoiceRecording && (
                    <span className="text-[10px] font-mono text-red-400 tracking-wide animate-pulse">
                      🔴 RECORDING TRANSCRIPT ACTIVE
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {/* Character limits indicator */}
                  <span className="text-[10px] text-neutral-600 font-mono">
                    {input.length} / 4000
                  </span>

                  {/* Core sends key button */}
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={(!input.trim() && attachments.length === 0) || isGenerating}
                    className={`rounded-xl p-2 font-semibold transition active:scale-95 ${
                      (!input.trim() && attachments.length === 0) || isGenerating
                        ? "bg-white/5 border border-white/5 text-neutral-500 cursor-not-allowed"
                        : "bg-indigo-500 hover:bg-indigo-600 border border-indigo-600 text-white shadow-lg shadow-indigo-500/25"
                    }`}
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Sub text informational footer warnings */}
            <p className="text-center text-[10px] text-neutral-600 tracking-wide select-none">
              AI Chatbot may display inaccurate info or error streamings. Real-time answers depend on active Gemini model selection weights.
            </p>
          </div>
        </div>
        )}
      </main>

      {/* SETTINGS PANEL OVERLAY MODAL */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={saveSettings}
      />

      {/* FULLSCREEN ZOOM LIGHTBOX OVERLAY */}
      {lightboxImage && (
        <div 
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 bg-neutral-950/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4 select-none cursor-zoom-out"
        >
          {/* Top Info Bar */}
          <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between px-6 z-10">
            <div className="flex flex-col">
              <span className="text-xs uppercase tracking-widest font-bold text-neutral-400 font-mono">Banana Lightbox</span>
              <span className="text-[11px] text-white font-medium max-w-lg truncate">{lightboxImage.prompt}</span>
            </div>
            <button
              onClick={() => setLightboxImage(null)}
              className="p-2 rounded-full hover:bg-white/10 text-neutral-400 hover:text-white transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Full Screen Image Container */}
          <div className="relative max-w-[90vw] max-h-[80vh] w-full h-full flex items-center justify-center py-4" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.prompt}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full rounded-xl object-contain shadow-2xl border border-white/5"
            />
          </div>

          {/* Bottom Actions Frame */}
          <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-center gap-4 px-6 z-10" onClick={(e) => e.stopPropagation()}>
            <a
              href={lightboxImage.url}
              download={`Banana-Art-Full-${lightboxImage.id.slice(0, 5)}.png`}
              className="flex items-center gap-2 bg-white hover:bg-neutral-200 text-black text-xs font-bold rounded-xl px-4 py-2.5 transition active:scale-95 shadow-lg cursor-pointer"
            >
              <Download className="h-4 w-4 animate-bounce" /> Download Art
            </a>
            <button
              onClick={() => {
                handleImportToChat(lightboxImage);
                setLightboxImage(null);
              }}
              className="flex items-center gap-2 bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/30 text-pink-400 text-xs font-bold rounded-xl px-4 py-2.5 transition active:scale-95"
            >
              <Sparkles className="h-4 w-4 text-pink-400 animate-pulse" /> Send to Chat
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
