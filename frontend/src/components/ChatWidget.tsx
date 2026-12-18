'use client';

import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, X, Send, Bot, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { apiFetch } from '@/lib/auth';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const WELCOME: ChatMessage = {
  role: 'assistant',
  content:
    "Hi! I'm Pramaan Assistant. Ask me anything about how the platform works — reputation scores, evidence, passports, or how recruiters find candidates.",
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'checking' | 'online' | 'offline'>('idle');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    apiFetch<{ data: { available: boolean; model: string | null } }>('/chatbot/status')
      .then((res) => {
        if (!cancelled) setStatus(res.data?.available ? 'online' : 'offline');
      })
      .catch(() => {
        if (!cancelled) setStatus('offline');
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setError(null);
    const next = [...messages, { role: 'user' as const, content: text }];
    setMessages(next);
    setInput('');
    setLoading(true);

    try {
      const res = await apiFetch<{ data: { content: string } }>('/chatbot/chat', {
        method: 'POST',
        body: JSON.stringify({ messages: next }),
      });
      setMessages((prev) => [...prev, { role: 'assistant', content: res.data.content }]);
      setStatus('online');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setMessages((prev) => [...prev, { role: 'assistant', content: '[Assistant unavailable — is Ollama running?]' }]);
    } finally {
      setLoading(false);
    }
  };

  const statusColor =
    status === 'online' ? 'bg-emerald-400' : status === 'offline' ? 'bg-red-400' : 'bg-gray-500';
  const statusLabel =
    status === 'online' ? 'Online' : status === 'offline' ? 'Offline' : status === 'checking' ? 'Checking…' : 'Not checked';

  return (
    <>
      <motion.button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close chat' : 'Open chat'}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.96 }}
        className="fixed bottom-5 right-5 z-[100] w-14 h-14 rounded-full bg-acidLime hover:bg-acidLimeHover text-darkCarbon shadow-xl flex items-center justify-center"
      >
        {open ? <X className="w-6 h-6 stroke-[3]" /> : <MessageCircle className="w-6 h-6 stroke-[2.5]" />}
      </motion.button>

      <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-24 right-5 z-[100] w-[calc(100vw-2.5rem)] max-w-sm h-[540px] max-h-[70vh] rounded-2xl border border-darkBorder bg-darkCard shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-darkBorder bg-darkCarbon/80">
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-acidLime flex items-center justify-center text-darkCarbon">
                <Bot className="w-5 h-5" />
              </div>
              <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-darkCarbon ${statusColor}`} />
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm text-white uppercase tracking-wide">Pramaan Assistant</p>
              <p className="text-[11px] text-gray-400 font-mono">{statusLabel}</p>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-darkBg/40">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-acidLime text-darkCarbon font-medium rounded-br-sm'
                      : 'bg-darkCardHover border border-darkBorder text-gray-100 rounded-bl-sm'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-2xl bg-darkCardHover border border-darkBorder text-gray-400 flex items-center gap-2 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin text-acidLime" />
                  Thinking…
                </div>
              </div>
            )}
            {error && (
              <p className="text-[11px] text-red-400 font-mono text-center">{error}</p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="px-3 py-3 border-t border-darkBorder bg-darkCarbon/80 flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Pramaan…"
              className="flex-1 bg-darkCard border border-darkBorder rounded-full px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-acidLime"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="w-10 h-10 rounded-full bg-acidLime hover:bg-acidLimeHover text-darkCarbon flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-5 h-5 stroke-[2.5]" />
            </button>
          </form>
        </motion.div>
      )}
      </AnimatePresence>
    </>
  );
}
