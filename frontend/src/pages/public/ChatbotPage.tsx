import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Send,
  Trash2,
  Copy,
  Check,
  ArrowRight,
  Bot,
  User,
  ShieldAlert,
  Activity,
  Layers,
  FlaskConical,
  Stethoscope,
  Lock,
  Compass,
  CornerDownLeft,
  ChevronRight
} from 'lucide-react';
import { sendChatMessage, fetchStarterPrompts, ChatMessage, PromptSuggestion } from '../../services/chatService';
import { useAuth } from '../../contexts/AuthContext';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const ChatbotPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `### 🌿 Welcome to the SkinIntelligence Platform Assistant!

I am trained on the entire architecture and domain science of this platform. Ask me anything, or pick one of the featured topics on the left to get started:

- 🔬 **AI Vision & Grad-CAM:** How our 300×300 CNN models generate explainability heatmaps
- 📊 **5-Factor Health Score:** Breakdown of Assessment (35%), Lifestyle (20%), Routine (20%), Sleep (15%), and Hydration (10%)
- 🛡️ **Allergy Safety Filter:** Strict INCI cross-referencing and contraindication warnings
- ☀️ **AM / 🌙 PM Routines:** Proper application order, active ingredient wait times, and habit streaks
- 👥 **Multi-Role Portals:** Workflows for Patients, Consultants, Dermatologists, and Admins
- 🔒 **Clinical Privacy:** End-to-end photo vault encryption and non-diagnostic boundaries`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestions: [
        "How does the Grad-CAM visualizer explain AI diagnosis?",
        "What is the exact 5-factor scoring formula?",
        "Can I use Retinol and AHA/BHA exfoliants together?",
        "How do daily notifications work?"
      ],
      relatedLinks: [
        { label: "AI Skin Analysis", url: "/skin-analysis", description: "Run facial assessment" },
        { label: "Personalized Routine", url: "/routine", description: "View AM/PM regimen" },
        { label: "Ingredients Library", url: "/ingredients", description: "Search actives & safety" }
      ]
    }
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<PromptSuggestion[]>([]);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Load prompt suggestions
    fetchStarterPrompts().then(setCategories);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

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
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleClear = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: "Chat history cleared. How can I assist you with the platform, AI models, or skincare science?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: [
          "Explain the Grad-CAM heatmaps",
          "What is the 5-factor scoring formula?",
          "How does the allergy safety filter work?"
        ]
      }
    ]);
  };

  const formatInlineMarkdown = (text: string): string => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-cream-200 text-charcoal-800 font-mono text-xs">$1</code>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-sage-700 font-bold underline hover:text-sage-900">$1</a>');
  };

  const renderMessageContent = (content: string) => {
    const lines = content.split('\n');
    return (
      <div className="space-y-2 text-sm sm:text-base leading-relaxed text-charcoal-800">
        {lines.map((line, idx) => {
          if (line.startsWith('### ')) {
            return (
              <h3 key={idx} className="font-heading font-bold text-lg sm:text-xl text-charcoal-900 mt-3 mb-1">
                {line.replace('### ', '')}
              </h3>
            );
          }
          if (line.startsWith('#### ')) {
            return (
              <h4 key={idx} className="font-heading font-semibold text-sm sm:text-base text-sage-800 mt-2">
                {line.replace('#### ', '')}
              </h4>
            );
          }
          if (line.startsWith('- ')) {
            return (
              <div key={idx} className="flex items-start gap-2 ml-1 my-0.5">
                <span className="text-sage-600 font-bold leading-tight">•</span>
                <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line.replace('- ', '')) }} />
              </div>
            );
          }
          if (line.startsWith('1. ') || line.startsWith('2. ') || line.startsWith('3. ') || line.startsWith('4. ') || line.startsWith('5. ')) {
            const num = line.slice(0, 3);
            const rest = line.slice(3);
            return (
              <div key={idx} className="flex items-start gap-2 ml-1 my-1">
                <span className="font-bold text-sage-700 text-xs sm:text-sm bg-sage-50 px-1.5 py-0.5 rounded">{num}</span>
                <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(rest) }} />
              </div>
            );
          }
          if (line.startsWith('> ')) {
            return (
              <blockquote key={idx} className="border-l-4 border-sage-500 pl-3.5 my-2 text-xs sm:text-sm text-charcoal-700 italic bg-cream-200/50 py-1.5 rounded-r-lg">
                <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line.replace('> ', '')) }} />
              </blockquote>
            );
          }
          if (!line.trim()) {
            return <div key={idx} className="h-1.5" />;
          }
          return (
            <p key={idx} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line) }} />
          );
        })}
      </div>
    );
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sparkles': return <Sparkles className="w-4 h-4 text-amber-500" />;
      case 'ShieldCheck': return <FlaskConical className="w-4 h-4 text-rose-500" />;
      case 'Activity': return <Activity className="w-4 h-4 text-emerald-600" />;
      case 'Users': return <Stethoscope className="w-4 h-4 text-blue-500" />;
      default: return <Bot className="w-4 h-4 text-sage-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-transparent py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

        {/* Page Hero Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-100 text-sage-800 text-xs font-bold tracking-wide uppercase">
            <Bot className="w-3.5 h-3.5" />
            <span>AI Platform Assistant </span>
          </div>
          <h1 className="font-heading font-bold text-3xl sm:text-5xl text-charcoal-900 tracking-tight">
            SkinIntelligence AI Assistant
          </h1>
          <p className="text-sm sm:text-base text-charcoal-700/80 max-w-2xl mx-auto leading-relaxed">
            Your conversational guide to computer vision models, Grad-CAM explainability, 5-pillar health scoring, formulation safety, and multi-role clinical workflows.
          </p>
        </div>

        {/* Main Interface: Side Categories + Interactive Chat Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Panel: Domain Knowledge & Quick Prompts */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-card space-y-5">
              <div className="flex items-center justify-between border-b border-cream-200 pb-3">
                <h2 className="font-heading font-bold text-base text-charcoal-900 flex items-center gap-2">
                  <Compass className="w-4 h-4 text-sage-600" />
                  <span>Knowledge Domains</span>
                </h2>
                <span className="text-[11px] font-semibold text-sage-700 bg-sage-50 px-2 py-0.5 rounded-full">
                  Click to Ask
                </span>
              </div>

              {/* Category Selector Tabs */}
              <div className="space-y-4">
                {categories.map((cat, cIdx) => {
                  const isActive = activeCategoryIndex === cIdx;
                  return (
                    <div
                      key={cIdx}
                      className={`rounded-2xl border transition-all ${isActive
                        ? 'border-sage-300 bg-sage-50/40 shadow-soft'
                        : 'border-cream-200 bg-white hover:border-cream-300'
                        }`}
                    >
                      <button
                        onClick={() => setActiveCategoryIndex(cIdx)}
                        className="w-full text-left p-3.5 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-cream-100">
                            {getCategoryIcon(cat.icon)}
                          </div>
                          <div>
                            <p className="font-heading font-semibold text-xs sm:text-sm text-charcoal-900">
                              {cat.category}
                            </p>
                            <p className="text-[11px] text-charcoal-700/60 line-clamp-1">
                              {cat.description}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className={`w-4 h-4 text-charcoal-700/40 transition-transform ${isActive ? 'rotate-90 text-sage-600' : ''}`} />
                      </button>

                      {/* Prompts under active category */}
                      {isActive && (
                        <div className="px-3.5 pb-3.5 pt-1 border-t border-sage-200/60 space-y-2">
                          {cat.prompts.map((p, pIdx) => (
                            <button
                              key={pIdx}
                              onClick={() => handleSend(p)}
                              className="w-full text-left p-2 rounded-xl bg-white hover:bg-sage-100/60 border border-sage-200/60 text-xs font-medium text-charcoal-800 transition-all flex items-center justify-between group"
                            >
                              <span>{p}</span>
                              <CornerDownLeft className="w-3 h-3 text-sage-500 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-2" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Links Card */}
            <div className="bg-gradient-to-br from-cream-50 to-sage-50/50 rounded-3xl p-5 border border-cream-300 space-y-3">
              <h3 className="text-xs font-bold text-charcoal-900 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-sage-600" />
                <span>Quick Platform Destinations</span>
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                <button
                  onClick={() => navigate('/skin-analysis')}
                  className="p-2.5 rounded-xl bg-white border border-cream-300 text-charcoal-800 hover:border-sage-400 hover-lift text-left transition-all flex items-center justify-between"
                >
                  <span>AI Analysis</span>
                  <ArrowRight className="w-3 h-3 text-sage-600" />
                </button>
                <button
                  onClick={() => navigate('/routine')}
                  className="p-2.5 rounded-xl bg-white border border-cream-300 text-charcoal-800 hover:border-sage-400 hover-lift text-left transition-all flex items-center justify-between"
                >
                  <span>My Routine</span>
                  <ArrowRight className="w-3 h-3 text-sage-600" />
                </button>
                <button
                  onClick={() => navigate('/ingredients')}
                  className="p-2.5 rounded-xl bg-white border border-cream-300 text-charcoal-800 hover:border-sage-400 hover-lift text-left transition-all flex items-center justify-between"
                >
                  <span>Ingredients</span>
                  <ArrowRight className="w-3 h-3 text-sage-600" />
                </button>
                <button
                  onClick={() => navigate('/planner')}
                  className="p-2.5 rounded-xl bg-white border border-cream-300 text-charcoal-800 hover:border-sage-400 hover-lift text-left transition-all flex items-center justify-between"
                >
                  <span>Weekly Rituals</span>
                  <ArrowRight className="w-3 h-3 text-sage-600" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel: Primary Chat Conversation Box */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-cream-300 shadow-card flex flex-col h-[760px] overflow-hidden">

            {/* Chat Window Top Bar */}
            <div className="px-6 py-4 border-b border-cream-300 bg-cream-50/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sage-600 to-rose-400 flex items-center justify-center text-white shadow-soft">
                    <Bot className="w-5 h-5" />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-base text-charcoal-900 leading-none">
                    SkinIntelligence AI Core
                  </h2>
                  <p className="text-xs text-charcoal-700/60 mt-1 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Domain Knowledge Engine Active • Explainable AI</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleClear}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-charcoal-700 hover:text-rose-600 hover:bg-rose-50 border border-cream-300 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset Chat</span>
                </button>
              </div>
            </div>

            {/* Chat Message Stream */}
            <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-cream-50/30">
              {messages.map((m) => {
                const isBot = m.role === 'assistant';
                return (
                  <div
                    key={m.id}
                    className={`flex items-start gap-3.5 ${isBot ? 'flex-row' : 'flex-row-reverse'}`}
                  >
                    {/* Avatar */}
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${isBot
                        ? 'bg-sage-600 text-white shadow-soft'
                        : 'bg-charcoal-900 text-cream-100'
                        }`}
                    >
                      {isBot ? <Bot className="w-4 h-4" /> : (user?.full_name ? user.full_name.charAt(0) : <User className="w-4 h-4" />)}
                    </div>

                    {/* Message Bubble */}
                    <div className={`max-w-[85%] sm:max-w-[80%] space-y-2`}>
                      <div
                        className={`rounded-3xl p-5 shadow-soft relative group ${isBot
                          ? 'bg-white border border-cream-300 text-charcoal-900 rounded-tl-sm'
                          : 'bg-charcoal-900 text-cream-50 rounded-tr-sm'
                          }`}
                      >
                        {/* Copy button on hover for bot messages */}
                        {isBot && (
                          <button
                            onClick={() => handleCopy(m.id, m.content)}
                            title="Copy response"
                            className="absolute top-4 right-4 p-1.5 rounded-lg bg-cream-100 hover:bg-cream-200 text-charcoal-700 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            {copiedIndex === m.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}

                        {renderMessageContent(m.content)}

                        {/* Interactive Direct Page Action Links */}
                        {isBot && m.relatedLinks && m.relatedLinks.length > 0 && (
                          <div className="mt-4 pt-3 border-t border-cream-200 flex flex-wrap gap-2">
                            {m.relatedLinks.map((link, lIdx) => (
                              <button
                                key={lIdx}
                                onClick={() => navigate(link.url)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-sage-50 text-sage-900 hover:bg-sage-100 border border-sage-200/80 transition-all hover-lift"
                              >
                                <span>{link.label}</span>
                                <ArrowRight className="w-3 h-3 text-sage-600" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Timestamp */}
                      <div className={`text-[10px] text-charcoal-700/50 px-2 ${isBot ? 'text-left' : 'text-right'}`}>
                        {m.timestamp}
                      </div>

                      {/* Follow-up Suggestions Chips */}
                      {isBot && m.suggestions && m.suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {m.suggestions.map((sug, sIdx) => (
                            <button
                              key={sIdx}
                              onClick={() => handleSend(sug)}
                              className="text-xs font-medium text-charcoal-800 bg-white hover:bg-cream-200/70 border border-cream-300 rounded-full px-3 py-1.5 text-left shadow-2xs hover-lift transition-all flex items-center gap-1.5"
                            >
                              <span className="text-sage-600">✨</span>
                              <span>{sug}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Loading Bubble */}
              {isLoading && (
                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-sage-600 text-white flex items-center justify-center flex-shrink-0 shadow-soft">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-white border border-cream-300 rounded-3xl rounded-tl-sm p-4 shadow-soft flex items-center gap-3">
                    <Sparkles className="w-4 h-4 text-sage-600 animate-spin" />
                    <span className="text-xs sm:text-sm text-charcoal-700 font-medium">
                      Consulting platform intelligence engine...
                    </span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Form Bar */}
            <div className="p-4 bg-white border-t border-cream-300">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Type your question about AI vision, health score, routines, ingredients, or roles..."
                    disabled={isLoading}
                    className="w-full bg-cream-100/70 border border-cream-300 rounded-2xl px-4 py-3.5 text-sm text-charcoal-900 placeholder:text-charcoal-700/50 focus:outline-none focus:ring-2 focus:ring-sage-400 focus:bg-white transition-all pr-24"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1 text-[10px] text-charcoal-700/40 font-semibold bg-cream-200 px-2 py-0.5 rounded">
                    <span>Enter</span>
                    <CornerDownLeft className="w-2.5 h-2.5" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!inputMessage.trim() || isLoading}
                  className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-charcoal-900 text-cream-100 font-semibold text-sm shadow-soft hover:bg-charcoal-800 disabled:opacity-40 disabled:cursor-not-allowed hover-lift transition-all"
                >
                  <span>Send</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Retain Required Medical Disclaimer */}
        <MedicalDisclaimer />
      </div>
    </div>
  );
};
