import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';
import { X, Send, Bot, User, ExternalLink, ThumbsUp, ThumbsDown, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { formatRelative } from '@/lib/utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: Array<{ procedureId: string; title: string; url: string; relevanceScore: number }>;
  timestamp: Date;
}

const SUGGESTIONS_BY_ROLE: Record<string, string[]> = {
  student: [
    'Comment obtenir un certificat de scolarité ?',
    "Que faire en cas d'absence à un examen ?",
    'Comment demander un stage ?',
  ],
  teacher: [
    "Que faire si je surprends un étudiant en train de tricher ?",
    'Comment demander un congé ?',
    "Comment signaler une absence d'étudiant ?",
  ],
  parent: [
    "Comment suivre la scolarité de mon enfant ?",
    'Qui contacter pour un problème de paiement ?',
  ],
  supplier: [
    'Comment soumettre une facture ?',
    'Comment proposer un stage ?',
  ],
  default: [
    'Quelles sont les procédures disponibles ?',
    'Comment initier une demande ?',
  ],
};

export const AIChat = () => {
  const { t, i18n } = useTranslation();
  const { aiChatOpen, setAiChatOpen } = useUIStore();
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string>();
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (aiChatOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiChatOpen, messages]);

  const suggestions = SUGGESTIONS_BY_ROLE[user?.role ?? 'default'] ?? SUGGESTIONS_BY_ROLE.default;

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { role: 'user', content: text, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        question: text,
        conversationId,
        language: i18n.language,
      });

      const assistantMsg: Message = {
        role: 'assistant',
        content: data.data.answer,
        sources: data.data.sources,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      if (data.data.conversationId) setConversationId(data.data.conversationId);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: { message?: string } } } };
      const msg = error.response?.data?.error?.message ?? t('common.error');
      toast.error(msg);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: msg, timestamp: new Date() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const submitFeedback = async (helpful: boolean) => {
    if (!conversationId) return;
    try {
      await api.post('/ai/feedback', { conversationId, helpful });
      toast.success(helpful ? 'Merci pour votre retour !' : 'Retour enregistré');
    } catch {
      // Non-critical
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  if (!aiChatOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-40 backdrop-blur-sm"
        onClick={() => setAiChatOpen(false)}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-card border-l border-border shadow-2xl z-50 flex flex-col animate-slide-in-right"
        role="dialog"
        aria-label={t('ai.title')}
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-gradient-to-r from-esprit-red to-esprit-red-dark text-white rounded-tl-none">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            <div>
              <h2 className="font-semibold text-sm">{t('ai.title')}</h2>
              <p className="text-xs text-white/70">{t('ai.onlyProcedures')}</p>
            </div>
          </div>
          <button
            onClick={() => setAiChatOpen(false)}
            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
            aria-label={t('common.close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="space-y-4">
              <div className="text-center py-6">
                <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">{t('ai.onlyProcedures')}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-medium">{t('ai.suggestions')}</p>
                <div className="space-y-2">
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(s)}
                      className="w-full text-left text-sm px-3 py-2 bg-muted rounded-xl hover:bg-muted/80 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn('flex gap-3', msg.role === 'user' && 'flex-row-reverse')}
            >
              <div className={cn(
                'h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold',
                msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              )}>
                {msg.role === 'user' ? (
                  <User className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>

              <div className={cn('max-w-[80%] space-y-2', msg.role === 'user' && 'items-end')}>
                <div className={cn(
                  'rounded-2xl px-4 py-3 text-sm leading-relaxed',
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-tr-sm'
                    : 'bg-muted text-foreground rounded-tl-sm'
                )}>
                  {msg.content}
                </div>

                {msg.sources && msg.sources.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground font-medium">{t('ai.sources')}</p>
                    {msg.sources.map((src, j) => (
                      <a
                        key={j}
                        href={src.url}
                        className="flex items-center gap-1.5 text-xs text-primary hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        {src.title}
                      </a>
                    ))}
                  </div>
                )}

                {msg.role === 'assistant' && i === messages.length - 1 && conversationId && (
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-muted-foreground">{t('ai.helpful')}</p>
                    <button
                      onClick={() => submitFeedback(true)}
                      className="p-1 hover:text-green-500 text-muted-foreground transition-colors"
                      aria-label="Utile"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => submitFeedback(false)}
                      className="p-1 hover:text-red-500 text-muted-foreground transition-colors"
                      aria-label="Pas utile"
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                <Bot className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-muted-foreground flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('ai.thinking')}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-border">
          <div className="flex gap-2 items-end bg-muted rounded-2xl p-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('ai.placeholder')}
              className="flex-1 bg-transparent text-sm resize-none max-h-32 focus:outline-none placeholder:text-muted-foreground"
              rows={1}
              aria-label={t('ai.placeholder')}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              className="p-2 bg-primary text-primary-foreground rounded-xl disabled:opacity-50 hover:bg-primary/90 transition-colors shrink-0"
              aria-label={t('ai.send')}
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
