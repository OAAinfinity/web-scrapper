import React, { useState } from 'react';
import { Sparkles, Send, X, Bot, User, Loader2, ArrowRight, Lightbulb } from 'lucide-react';
import { ChatMessage } from '../types';

interface DataChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: Record<string, any>[];
  entityName?: string;
}

const QUICK_PROMPTS = [
  'What is the average and highest price/value in this dataset?',
  'Summarize the top 5 records and highlight key differences',
  'Which categories or authors appear most frequently?',
  'Find any anomalies or incomplete records',
  'Format the top 3 items as an executive summary bullet list',
];

export const DataChatModal: React.FC<DataChatModalProps> = ({
  isOpen,
  onClose,
  records,
  entityName = 'Records',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hello! I have loaded your dataset of **${records.length} ${entityName}s**. You can ask me any statistical questions, data summaries, groupings, or filtering queries.`,
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async (queryText?: string) => {
    const text = queryText || input.trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/scrape/analyze-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: text,
          records: records.slice(0, 150),
          entityName,
          chatHistory: messages.slice(-4),
        }),
      });

      const data = await response.json();

      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: data.answer || 'I could not generate an answer for this query.',
        timestamp: new Date().toLocaleTimeString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        content: `Error generating analysis: ${err.message || 'Network error'}`,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
      <div className="bg-[#101014] rounded-2xl max-w-2xl w-full h-[650px] shadow-2xl border border-[#262634] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-[#1E1E26] flex items-center justify-between bg-[#0C0C10]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#181824] border border-[#2A2A3A] flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">AI Data Assistant</h3>
              <p className="text-[11px] text-slate-400">
                Grounded on {records.length} extracted {entityName}s
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-[#1C1C28]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-[#181824] border border-[#2A2A3A] flex items-center justify-center text-white shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-emerald-400" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-emerald-600 text-white rounded-br-xs'
                    : 'bg-[#14141C] border border-[#22222E] text-slate-200 rounded-bl-xs'
                }`}
              >
                <div className="whitespace-pre-wrap font-sans">{msg.content}</div>
                <span
                  className={`text-[9px] mt-1.5 block ${
                    msg.role === 'user' ? 'text-emerald-200 text-right' : 'text-slate-500'
                  }`}
                >
                  {msg.timestamp}
                </span>
              </div>

              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950 font-bold shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-full bg-[#181824] border border-[#2A2A3A] flex items-center justify-center text-white shrink-0">
                <Bot className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="bg-[#14141C] border border-[#22222E] rounded-2xl p-3.5 text-xs text-slate-400 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                <span>Analyzing dataset with Gemini...</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2 border-t border-[#1E1E26] bg-[#0C0C10]">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            <span className="text-[10px] font-bold text-slate-400 shrink-0 flex items-center gap-1">
              <Lightbulb className="w-3 h-3 text-amber-400" /> Suggestions:
            </span>
            {QUICK_PROMPTS.map((promptText, i) => (
              <button
                key={i}
                onClick={() => handleSend(promptText)}
                disabled={isLoading}
                className="shrink-0 text-[11px] px-2.5 py-1 rounded-full bg-[#161622] border border-[#262638] text-slate-300 hover:border-[#383850] hover:text-white transition"
              >
                {promptText}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 border-t border-[#1E1E26] bg-[#101014] flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Ask anything about the scraped data..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-[#262634] focus:outline-emerald-500 bg-[#0A0A0E] text-slate-100 placeholder:text-slate-500"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold disabled:opacity-40 transition shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
