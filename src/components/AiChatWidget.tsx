import React, { useEffect, useRef, useState } from 'react';
import { Loader2, MessageSquare, Send, X } from 'lucide-react';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const WHATSAPP_URL = 'https://wa.me/8801578367800';
const FALLBACK_TEXT = 'AI chat শীঘ্রই আসছে — জরুরি হলে WhatsApp-এ মেসেজ করুন';
const GREETING: ChatMessage = {
  role: 'assistant',
  content:
    'আসসালামু আলাইকুম! আমি vatx.bd-এর AI সহায়ক। ভ্যাট, আয়কর রিটার্ন, চালান যাচাই বা আমাদের টুল সম্পর্কে জিজ্ঞাসা করুন। / Hello! Ask me about vatx.bd VAT & tax tools.',
};

export default function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading, open]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    const next: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(-10) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.reply) {
        setUnavailable(true);
        setMessages((prev) => [...prev, { role: 'assistant', content: FALLBACK_TEXT }]);
        return;
      }
      setMessages((prev) => [...prev, { role: 'assistant', content: String(data.reply) }]);
    } catch {
      setUnavailable(true);
      setMessages((prev) => [...prev, { role: 'assistant', content: FALLBACK_TEXT }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed left-5 bottom-24 md:bottom-5 z-[9998] flex flex-col items-start gap-3">
      {open && (
        <div className="w-[calc(100vw-2.5rem)] max-w-[360px] rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col">
          <div className="bg-[#064e3b] text-white px-4 py-3 flex items-center justify-between">
            <div>
              <p className="font-bold text-sm leading-tight">vatx.bd AI সহায়ক</p>
              <p className="text-[11px] opacity-80 leading-tight">VAT &amp; tax help • সাধারণ তথ্য মাত্র</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div ref={listRef} className="h-80 overflow-y-auto px-3 py-3 space-y-2.5 bg-[#FBFBFA] dark:bg-zinc-950">
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                <div
                  className={
                    m.role === 'user'
                      ? 'max-w-[85%] rounded-2xl rounded-br-md bg-[#064e3b] text-white px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words'
                      : 'max-w-[85%] rounded-2xl rounded-bl-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words'
                  }
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-sm text-zinc-500 flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin" /> উত্তর তৈরি হচ্ছে…
                </div>
              </div>
            )}
            {unavailable && (
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center text-sm font-semibold text-[#064e3b] dark:text-emerald-300 underline underline-offset-2 py-1"
              >
                WhatsApp-এ মেসেজ করুন
              </a>
            )}
          </div>

          <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center gap-2">
            <input
              type="text"
              value={input}
              maxLength={1000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void send();
              }}
              placeholder="প্রশ্ন লিখুন… / Ask a question…"
              className="flex-1 min-w-0 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[#064e3b]"
            />
            <button
              type="button"
              onClick={() => void send()}
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="shrink-0 rounded-xl bg-[#064e3b] text-white p-2.5 hover:bg-[#065f46] transition-colors disabled:opacity-40"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close AI chat' : 'Open AI chat'}
        className="w-14 h-14 rounded-full bg-[#064e3b] text-white shadow-[0_4px_12px_rgba(0,0,0,0.25)] flex items-center justify-center hover:bg-[#065f46] transition-colors"
      >
        {open ? <X size={24} /> : <MessageSquare size={24} />}
      </button>
    </div>
  );
}
