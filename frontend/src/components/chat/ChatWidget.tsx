import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Maximize2,
  Trash2,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Bot
} from 'lucide-react';
import { sendChatMessage, ChatMessage, RelatedLink } from '../../services/chatService';
import { useAuth } from '../../contexts/AuthContext';

export const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `### 👋 Hi there! How can I assist your skin journey today?

Ask me anything about:
- 🔬 **AI & Grad-CAM Heatmaps:** How our computer vision diagnoses skin conditions
- 📊 **Skin Health Scoring:** The 5-factor weighted algorithm (0–100)
- 🌿 **Allergy Safety & Ingredients:** Preventing active clashes (e.g. Retinoids + AHAs)
- 📅 **AM/PM Routines & Weekly Planner:** Step-by-step rituals and habit tracking
- 👥 **Multi-Role Portals:** Switching between User, Consultant, and Dermatologist accounts`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestions: [
        "Explain Grad-CAM heatmaps",
        "How is the Health Score calculated?",
        "Can I mix Retinol with AHAs?",
        "How do daily notifications work?"
      ],
      relatedLinks: [
        { label: "AI Skin Analysis", url: "/skin-analysis" },
        { label: "My Routine", url: "/routine" }
      ]
    }
  ]);

  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // If user is already on the dedicated /chat page, we can minimize or hide the widget to avoid duplication
  const isDedicatedChatPage = location.pathname === '/chat';

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setUnreadCount(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen, messages]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const historyPayload = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await sendChatMessage(text, historyPayload, user?.role_name);

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: res.suggestions,
        relatedLinks: res.related_links,
        category: res.category
      };

      setMessages(prev => [...prev, botMsg]);

      if (!isOpen) {
        setUnreadCount(prev => prev + 1);
      }
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: "Conversation refreshed. What would you like to explore about our AI models, scoring, or skincare routines?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: [
          "Explain Grad-CAM heatmaps",
          "What is the 5-factor scoring formula?",
          "How does allergy checking work?"
        ]
      }
    ]);
  };

  // Render markdown-like elements
  const renderMessageContent = (content: string) => {
    const lines = content.split('\n');
    return (
      <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
        {lines.map((line, idx) => {
          if (line.startsWith('### ')) {
            return (
              <h4 key={idx} className="font-heading font-bold text-sm sm:text-base text-charcoal-900 mt-2 mb-1">
                {line.replace('### ', '')}
              </h4>
            );
          }
          if (line.startsWith('#### ')) {
            return (
              <h5 key={idx} className="font-heading font-semibold text-xs sm:text-sm text-sage-800 mt-1.5">
                {line.replace('#### ', '')}
              </h5>
            );
          }
          if (line.startsWith('- ')) {
            return (
              <div key={idx} className="flex items-start gap-1.5 ml-1 my-0.5">
                <span className="text-sage-600 font-bold">•</span>
                <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line.replace('- ', '')) }} />
              </div>
            );
          }
          if (line.startsWith('> ')) {
            return (
              <blockquote key={idx} className="border-l-2 border-sage-400 pl-2.5 my-1.5 text-[11px] sm:text-xs text-charcoal-700/80 italic bg-cream-100/60 py-1 rounded-r">
                <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line.replace('> ', '')) }} />
              </blockquote>
            );
          }
          if (!line.trim()) {
            return <div key={idx} className="h-1" />;
          }
          return (
            <p key={idx} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line) }} />
          );
        })}
      </div>
    );
  };

  const formatInlineMarkdown = (text: string): string => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-cream-200 text-charcoal-800 font-mono text-[11px]">$1</code>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-sage-700 font-semibold underline hover:text-sage-900">$1</a>');
  };

  if (isDedicatedChatPage) {
    return null; // Don't show floating widget on the dedicated full-screen /chat page
  }

  return (
    <aside aria-label="SkinIntelligence Assistant Chat Widget" className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Expanded Chat Dialog */}
      {isOpen && (
        <section
          aria-label="Interactive AI Skincare Assistant Chatbot"
          className="w-[calc(100vw-2rem)] sm:w-[410px] h-[540px] max-h-[82vh] mb-3 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-cream-300 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-cream-100 via-rose-50/50 to-sage-50 border-b border-cream-300 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sage-500 to-rose-400 flex items-center justify-center text-white shadow-soft">
                  <Bot className="w-4 h-4" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-charcoal-900 flex items-center gap-1.5 leading-none">
                  SkinIntelligence AI
                  <span className="text-[10px] font-semibold text-sage-700 bg-sage-100/80 px-1.5 py-0.2 rounded-full">Assistant</span>
                </h3>
                <p className="text-[10px] text-charcoal-700/60 mt-0.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Online • Knows entire project
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => { setIsOpen(false); navigate('/chat'); }}
                title="Expand to Full Page Assistant"
                className="p-1.5 text-charcoal-700/70 hover:text-charcoal-900 hover:bg-cream-200/80 rounded-lg transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleClear}
                title="Clear conversation"
                className="p-1.5 text-charcoal-700/70 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close chat"
                className="p-1.5 text-charcoal-700/70 hover:text-charcoal-900 hover:bg-cream-200/80 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Conversation Stream */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 bg-cream-50/40">
            {messages.map((m) => {
              const isBot = m.role === 'assistant';
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isBot ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 shadow-soft ${
                      isBot
                        ? 'bg-white border border-cream-300 text-charcoal-800 rounded-tl-sm'
                        : 'bg-charcoal-900 text-cream-50 rounded-tr-sm'
                    }`}
                  >
                    {renderMessageContent(m.content)}

                    {/* Related Direct Links */}
                    {isBot && m.relatedLinks && m.relatedLinks.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-cream-200/80 flex flex-wrap gap-1.5">
                        {m.relatedLinks.map((link, lIdx) => (
                          <button
                            key={lIdx}
                            onClick={() => {
                              navigate(link.url);
                              // Close widget on navigation so user sees page cleanly
                              setIsOpen(false);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-sage-50 text-sage-800 hover:bg-sage-100 border border-sage-200/80 transition-colors"
                          >
                            <span>{link.label}</span>
                            <ArrowRight className="w-2.5 h-2.5 text-sage-600" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <span className="text-[9px] text-charcoal-700/50 mt-1 px-1">
                    {m.timestamp}
                  </span>

                  {/* Dynamic Follow-up Suggestions */}
                  {isBot && m.suggestions && m.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2 max-w-[92%]">
                      {m.suggestions.map((sug, sIdx) => (
                        <button
                          key={sIdx}
                          onClick={() => handleSend(sug)}
                          className="text-[10px] font-medium text-charcoal-800 bg-white hover:bg-cream-100 border border-cream-300 rounded-full px-2.5 py-1 text-left shadow-2xs hover-lift transition-all"
                        >
                          ✨ {sug}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex items-start gap-2">
                <div className="bg-white border border-cream-300 rounded-2xl rounded-tl-sm px-3.5 py-2 shadow-soft flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-sage-600 animate-spin" />
                  <span className="text-xs text-charcoal-700/70 font-medium">Analyzing platform intelligence...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-3 bg-white border-t border-cream-300">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask about AI, routines, ingredients, score..."
                disabled={isLoading}
                className="flex-1 bg-cream-100 border border-cream-300 rounded-xl px-3.5 py-2 text-xs text-charcoal-900 placeholder:text-charcoal-700/50 focus:outline-none focus:ring-2 focus:ring-sage-400 focus:bg-white transition-all"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isLoading}
                className="p-2 rounded-xl bg-charcoal-900 text-cream-100 hover:bg-charcoal-800 disabled:opacity-40 disabled:cursor-not-allowed shadow-soft hover-lift transition-all"
                title="Send query"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <p className="text-[9px] text-charcoal-700/50 text-center mt-1.5">
              Educational wellness assistant • Non-diagnostic
            </p>
          </div>
        </section>
      )}

      {/* Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-sage-700 via-charcoal-900 to-charcoal-900 text-cream-100 shadow-card hover:shadow-glass hover-lift transition-all border border-sage-500/30"
        title="Open SkinIntelligence Chatbot"
      >
        <div className="relative">
          <Sparkles className="w-5 h-5 text-rose-300 animate-pulse" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
              {unreadCount}
            </span>
          )}
        </div>
        <span className="font-heading font-semibold text-xs tracking-tight">
          {isOpen ? 'Close Chat' : 'Ask AI Assistant'}
        </span>
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
      </button>
    </aside>
  );
};
