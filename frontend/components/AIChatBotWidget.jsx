"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, MessageSquare, X, Send, Trash2, Compass, Bot, UserRound, RefreshCw, ChevronDown } from "lucide-react";
import api from "@/services/api";

const QUICK_QUESTIONS = [
  "How do I add a product?",
  "How does AI Copywriter work?",
  "What are low stock alerts?",
  "Exporting PDF datasheets",
  "Take Website Tour",
];

export default function AIChatBotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(true);

  const [messages, setMessages] = useState([
    {
      id: "welcome",
      sender: "assistant",
      text: "Hello! I am Sprout AI, your botanical assistant. How can I help you manage your HerbSphere catalog or marketing copy today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, loading]);

  const toggleChat = () => {
    setIsOpen((prev) => !prev);
    setUnread(false);
  };

  const triggerTour = () => {
    window.dispatchEvent(new Event("open-herbsphere-tour"));
  };

  const handleSend = async (textToSend) => {
    const queryText = (textToSend || input).trim();
    if (!queryText || loading) return;

    if (queryText === "Take Website Tour") {
      triggerTour();
      setInput("");
      return;
    }

    const userMsg = {
      id: Date.now().toString(),
      sender: "user",
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      // API Call to Backend Assistant Chat
      const response = await api.post("/api/ai/assistant-chat", {
        message: queryText,
        history: messages.map((m) => ({ sender: m.sender, text: m.text })),
      });

      let replyText = response.data?.reply;
      if (!replyText) {
        replyText = "I'm ready to help you with HerbSphere's Products, AI Copywriter, Inventory management, and Order tracking!";
      }

      const aiMsg = {
        id: (Date.now() + 1).toString(),
        sender: "assistant",
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.warn("Assistant chat fallback response triggered:", err);
      // Smart Fallback Assistant Logic
      let fallbackText = "HerbSphere helps you manage raw materials, auto-generate AI marketing copy, track inventory low-stock alerts, and export PDF datasheets.";
      
      const lower = queryText.toLowerCase();
      if (lower.includes("add") || lower.includes("product")) {
        fallbackText = "To add a product, go to the Products section and click the '+ Add Product' button at the top right, or use the 1-Click 'Save to Catalog' feature inside the AI Content Copywriter!";
      } else if (lower.includes("ai") || lower.includes("copy") || lower.includes("content")) {
        fallbackText = "HerbSphere's AI Content Copywriter uses Gemini 2.0 to generate compliant descriptions, Instagram captions, marketing copy, and SEO keywords. You can export results to PDF, Markdown, or save directly to catalog!";
      } else if (lower.includes("stock") || lower.includes("inventory") || lower.includes("alert")) {
        fallbackText = "Stock Inventory tracks quantities across warehouses. Items below threshold triggers Low Stock Alerts with 1-click AI restock campaign generation.";
      } else if (lower.includes("pdf") || lower.includes("export") || lower.includes("markdown")) {
        fallbackText = "Inside the AI Content page, click 'PDF' or '.MD' on the top right action bar to download printable botanical product datasheets.";
      }

      const fallbackMsg = {
        id: (Date.now() + 1).toString(),
        sender: "assistant",
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: Date.now().toString(),
        sender: "assistant",
        text: "Chat cleared! How else can I assist your botanical enterprise?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <aside aria-label="HerbSphere Help & Chat Assistant" className="fixed bottom-6 right-6 z-50 font-mono">
      {/* Floating Chat Drawer Window */}
      {isOpen && (
        <div className="mb-4 w-[380px] max-w-[90vw] h-[520px] max-h-[80vh] flex flex-col rounded-3xl border border-herb-200 dark:border-[#253a2f] bg-white dark:bg-[#16221c] shadow-2xl overflow-hidden transition-all duration-300 animate-scaleUp">
          {/* Header */}
          <div className="bg-gradient-to-r from-herb-700 via-herb-600 to-emerald-700 p-4 text-white flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/10 border border-white/20">
                <Sparkles size={18} className="text-amber-300 animate-spin" />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 border border-white" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold tracking-wide flex items-center gap-1">
                  Sprout AI Assistant
                </h3>
                <span className="text-[9px] text-herb-100 flex items-center gap-1 font-sans">
                  Gemini 2.0 &bull; Online
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={triggerTour}
                className="p-1.5 rounded-full hover:bg-white/15 text-white transition cursor-pointer"
                title="Restart Website Tour"
              >
                <Compass size={15} />
              </button>
              <button
                type="button"
                onClick={handleClearHistory}
                className="p-1.5 rounded-full hover:bg-white/15 text-white transition cursor-pointer"
                title="Clear Chat History"
              >
                <Trash2 size={15} />
              </button>
              <button
                type="button"
                onClick={toggleChat}
                className="p-1.5 rounded-full hover:bg-white/15 text-white transition cursor-pointer"
                title="Close Assistant"
              >
                <ChevronDown size={18} />
              </button>
            </div>
          </div>

          {/* Quick FAQ Chips */}
          <div className="bg-herb-50/60 dark:bg-[#111c17] border-b border-slate-100 dark:border-[#253a2f] p-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="shrink-0 rounded-full border border-herb-200 dark:border-[#274d39] bg-white dark:bg-[#1a3326] px-2.5 py-1 text-[9px] font-bold text-herb-700 dark:text-herb-300 hover:bg-herb-100 dark:hover:bg-[#204230] transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-[#f8fbf7]/40 dark:bg-[#0e1713]/40">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.sender === "assistant" && (
                  <div className="h-7 w-7 rounded-full bg-herb-100 dark:bg-[#1a3326] border border-herb-200 dark:border-[#274d39] text-herb-700 dark:text-herb-300 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot size={14} />
                  </div>
                )}

                <div
                  className={`max-w-[78%] p-3 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-herb-600 text-white rounded-br-none font-mono shadow-sm"
                      : "bg-white dark:bg-[#16221c] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-[#253a2f] rounded-bl-none font-sans shadow-sm"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                  <span
                    className={`block text-[8px] mt-1 ${
                      msg.sender === "user" ? "text-herb-200 text-right font-mono" : "text-slate-400 font-mono"
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>

                {msg.sender === "user" && (
                  <div className="h-7 w-7 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                    <UserRound size={13} />
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {loading && (
              <div className="flex gap-2 justify-start items-center">
                <div className="h-7 w-7 rounded-full bg-herb-100 dark:bg-[#1a3326] text-herb-700 dark:text-herb-300 flex items-center justify-center shrink-0">
                  <Sparkles size={14} className="animate-spin" />
                </div>
                <div className="bg-white dark:bg-[#16221c] border border-slate-200 dark:border-[#253a2f] rounded-2xl rounded-bl-none px-4 py-2.5 text-xs text-slate-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-herb-500 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-herb-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-herb-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-slate-100 dark:border-[#253a2f] bg-white dark:bg-[#16221c] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Sprout AI anything..."
              className="flex-1 h-9 rounded-full border border-slate-300 dark:border-[#253a2f] bg-slate-50 dark:bg-[#111c17] px-3.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-herb-500 focus:ring-2 focus:ring-herb-100 font-sans"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="h-9 w-9 rounded-full bg-herb-600 hover:bg-herb-700 text-white flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-sm shrink-0"
              title="Send message"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={toggleChat}
        className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-herb-600 text-white shadow-xl transition-transform hover:scale-105 active:scale-95 cursor-pointer focus:outline-none focus:ring-4 focus:ring-herb-300"
        aria-label="Open Sprout AI Chat Assistant"
      >
        {/* Pulsing Outer Glow Aura */}
        <span className="absolute -inset-1 rounded-full bg-herb-500/40 animate-ping -z-10" />

        {isOpen ? (
          <X size={24} />
        ) : (
          <div className="relative flex items-center justify-center">
            <Sparkles size={24} className="text-amber-300" />
            {unread && (
              <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-amber-400 border-2 border-herb-600 animate-pulse" />
            )}
          </div>
        )}
      </button>
    </aside>
  );
}
