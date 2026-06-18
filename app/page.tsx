'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import type { UIMessage } from 'ai';
import { useState, useRef, useEffect } from 'react';
import { Send, Heart, AlertTriangle, Sparkles, User, Bot, ArrowRight } from 'lucide-react';

export default function ChatSession() {
  const [crisisAlert, setCrisisAlert] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
    onError: async (error: Error) => {
      try {
        const parsedError = JSON.parse(error.message);
        if (parsedError.error === 'CRISIS_TRIGGERED') {
          setCrisisAlert(parsedError.message);
        }
      } catch {
        console.error('An unexpected error occurred:', error);
      }
    }
  });

  const isLoading = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const onSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim()) {
      sendMessage({ text: input });
      setInput('');
    }
  };

  const quickPrompts = [
    { label: "Manage anxiety", text: "I'm feeling really anxious right now, can you help me calm down?" },
    { label: "Reframe a thought", text: "I want to challenge a negative thought I keep having." },
    { label: "Breathing exercise", text: "Can you guide me through a quick grounding or breathing exercise?" }
  ];

  return (
    <main className="relative flex flex-col items-center justify-between min-h-screen bg-gradient-to-tr from-slate-50 via-slate-50 to-indigo-50/30 text-slate-900 selection:bg-indigo-100">
      
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[300px] bg-gradient-to-b from-indigo-500/5 via-transparent to-transparent rounded-full blur-3xl pointer-events-none" />

      <header className="sticky top-0 z-50 w-full max-w-3xl px-4 py-4 backdrop-blur-md bg-white/70 border-b border-slate-200/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5 group">
          <div className="p-2 bg-rose-50 rounded-xl border border-rose-100 transition-transform group-hover:scale-105">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500/20" />
          </div>
          <div>
            <h1 className="font-semibold text-base tracking-tight text-slate-800">MindSpace</h1>
            <p className="text-[11px] text-slate-500 font-medium">Safe & Confidential</p>
          </div>
        </div>
      </header>

      <section className="flex-1 w-full max-w-3xl px-4 py-8 overflow-y-auto max-h-[calc(100vh-180px)] space-y-6 scrollbar-thin">
        {messages.length === 0 && !crisisAlert && (
          <div className="flex flex-col items-center justify-center text-center py-16 px-6 bg-white/60 backdrop-blur-sm rounded-2xl border border-slate-200/80 shadow-sm max-w-xl mx-auto mt-8 animate-fade-in">
            <div className="p-3.5 bg-indigo-50 rounded-2xl border border-indigo-100 mb-4 text-indigo-600">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-800 mb-2">Welcome to your safe space</h2>
            <p className="text-sm text-slate-500 leading-relaxed max-w-sm mx-auto mb-8">
              Share anything that is weighing on you. I am configured with gentle coping strategies to support your emotional journey.
            </p>
            
            <div className="w-full space-y-2.5 text-left">
              <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase px-1">Suggested Starters</p>
              <div className="flex flex-col gap-2">
                {quickPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => sendMessage({ text: prompt.text })}
                    className="flex items-center justify-between w-full p-3 text-sm bg-white hover:bg-slate-50 text-slate-700 font-medium rounded-xl border border-slate-200/70 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md group active:scale-[0.99]"
                  >
                    <span>{prompt.label}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 opacity-0 -translate-x-2 transition-all group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-indigo-500" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((m: UIMessage) => {
          const isUser = m.role === 'user';
          return (
            <div key={m.id} className={`flex gap-3 w-full ${isUser ? 'justify-end' : 'justify-start animate-fade-in'}`}>
              {!isUser && (
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-indigo-600 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl text-[14px] leading-relaxed shadow-sm transition-all ${
                  isUser
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-tr-none font-medium'
                    : 'bg-white border border-slate-200/90 text-slate-800 rounded-tl-none'
                }`}
              >
                {m.parts.map((part, index) => 
                  part.type === 'text' ? <span key={index} className="whitespace-pre-wrap">{part.text}</span> : null
                )}
              </div>

              {isUser && (
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 shadow-sm flex items-center justify-center text-indigo-600 mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 items-center justify-start">
            <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-indigo-600">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-slate-200/80 px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1.5 shadow-sm">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </section>

      <footer className="w-full max-w-3xl px-4 pb-6 bg-gradient-to-t from-slate-50 via-slate-50/90 to-transparent sticky bottom-0 pt-4">
        <form
          onSubmit={onSubmit}
          className="flex items-center gap-2 bg-white border border-slate-200 rounded-2xl p-2.5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/80 transition-all duration-300"
        >
          <input
            disabled={!!crisisAlert}
            className="flex-1 px-3 py-2 text-sm bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 disabled:cursor-not-allowed"
            value={input}
            placeholder="Tell me what's on your mind..."
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim() || !!crisisAlert}
            className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-xl transition-all shadow-sm active:scale-95 duration-200"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </footer>
    </main>
  );
}