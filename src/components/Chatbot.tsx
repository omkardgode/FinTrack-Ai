/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Transaction } from '../types';
import { getFinancialAdvice } from '../services/gemini';
import { MessageSquare, Send, Bot, User, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

interface Props {
  transactions: Transaction[];
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
}

export default function Chatbot({ transactions }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: "Hello! I'm your AI Financial Advisor. Ask me anything about your spending or for money-saving tips!", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), text: input, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const advice = await getFinancialAdvice(input, transactions);
      const botMsg: Message = { id: (Date.now() + 1).toString(), text: advice || "I'm sorry, I couldn't process that.", sender: 'bot' };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col h-[600px] overflow-hidden shadow-2xl">
      <div className="bg-emerald-500/10 p-4 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Bot className="w-5 h-5 text-zinc-950" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-zinc-200">Finance Assistant</h3>
            <p className="text-[10px] text-emerald-400 flex items-center gap-1">
              <span className="w-1 h-1 bg-emerald-400 rounded-full animate-pulse"></span> Ready to advise
            </p>
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-indigo-400 opacity-50" />
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 bg-zinc-950/20 custom-scrollbar">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] p-4 rounded-2xl ${
                  msg.sender === 'user'
                    ? 'bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-tr-none'
                    : 'bg-zinc-900/50 border border-zinc-800 text-zinc-300 rounded-tl-none'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[9px] font-bold uppercase tracking-widest ${msg.sender === 'user' ? 'text-indigo-400' : 'text-emerald-500'}`}>
                    {msg.sender === 'user' ? '-- user' : '-- finai'}
                  </span>
                </div>
                <div className={`text-xs leading-relaxed prose prose-invert prose-sm max-w-none ${msg.sender === 'bot' ? 'italic text-emerald-100/90' : ''}`}>
                   <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-zinc-900/50 p-4 rounded-2xl rounded-tl-none border border-zinc-800 flex gap-2">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" />
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-zinc-900 border-t border-zinc-800">
        <div className="flex gap-3 bg-zinc-950 border border-zinc-800 rounded-xl p-1 shadow-inner focus-within:border-zinc-700 transition-all">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask a query..."
            className="flex-1 bg-transparent py-2.5 px-3 text-xs outline-none placeholder-zinc-700 font-mono"
          />
          <button
            onClick={handleSend}
            disabled={isLoading}
            className="p-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-emerald-400 rounded-lg disabled:opacity-30 transition-all active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
