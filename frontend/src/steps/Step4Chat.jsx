import React, { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare, FileText, X, ChevronLeft, Sparkles, Bot, User } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { sendChatMessage } from '../api/client.js';
import Step3Analysis from './Step3Analysis.jsx';

const SUGGESTED_PROMPTS = [
  'Refine the architecture for maximum scalability',
  'Prioritize use cases by highest ROI',
  'Generate a vendor shortlist for each component',
  'Create an implementation brief for our engineering team',
  'What are the biggest risks I should plan for?',
  'Suggest quick wins we can ship in 2 weeks',
];

function ChatMessage({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center
        ${isUser ? 'bg-blue-600' : 'bg-slate-100'}`}>
        {isUser
          ? <User size={13} className="text-white" />
          : <Bot size={13} className="text-slate-500" />
        }
      </div>
      <div className={`flex-1 max-w-[85%] ${isUser ? 'items-end' : ''}`}>
        <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed
          ${isUser
            ? 'bg-blue-600 text-white rounded-tr-sm'
            : 'bg-white border border-slate-200 text-slate-700 rounded-tl-sm shadow-card'
          }`}>
          <div className="whitespace-pre-wrap">{msg.content}</div>
        </div>
        {msg.sources?.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {msg.sources.map((s, i) => (
              <span key={i} className="inline-flex items-center gap-1 text-[10px] text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
                <FileText size={9} />
                {s.filename} · {s.score}% match
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StreamingMessage({ content }) {
  return (
    <div className="flex gap-3">
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center">
        <Bot size={13} className="text-slate-500" />
      </div>
      <div className="flex-1 max-w-[85%]">
        <div className="rounded-2xl rounded-tl-sm px-4 py-3 text-sm bg-white border border-slate-200 text-slate-700 shadow-card">
          <div className="whitespace-pre-wrap">{content}</div>
          <span className="inline-block w-0.5 h-4 bg-blue-600 animate-pulse ml-0.5 align-middle" />
        </div>
      </div>
    </div>
  );
}

export default function Step4Chat() {
  const { sessionId, chatHistory, addChatMessage, goToStep } = useApp();
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState('');
  const [streamingSources, setStreamingSources] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, streaming]);

  async function handleSend(message) {
    const text = (message || input).trim();
    if (!text || isLoading) return;
    setInput('');
    addChatMessage('user', text);
    setIsLoading(true);
    setStreaming('');
    setStreamingSources([]);

    let fullText = '';
    let sources = [];

    try {
      for await (const event of sendChatMessage(sessionId, text, chatHistory)) {
        if (event.chunk) {
          fullText += event.chunk;
          setStreaming(fullText);
        }
        if (event.done) {
          sources = event.sources || [];
        }
        if (event.error) throw new Error(event.error);
      }
      addChatMessage('assistant', fullText, sources);
    } catch (err) {
      addChatMessage('assistant', `Error: ${err.message}`);
    } finally {
      setStreaming('');
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  if (showReport) {
    return (
      <div>
        <button
          className="btn-secondary flex items-center gap-2 mb-4"
          onClick={() => setShowReport(false)}
        >
          <ChevronLeft size={14} />
          Back to Chat
        </button>
        <Step3Analysis />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col animate-fade-in">
      {/* Header */}
      <div className="card p-4 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Sparkles size={15} className="text-blue-600" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-800">StratosAI Advisor</div>
            <div className="text-xs text-slate-400">Loaded with your diagnostic report + indexed SOPs</div>
          </div>
        </div>
        <button className="btn-secondary text-xs flex items-center gap-1.5" onClick={() => setShowReport(true)}>
          <FileText size={13} />
          View Report
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 min-h-0 mb-4">
        {chatHistory.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <MessageSquare size={36} className="text-slate-200 mx-auto mb-3" />
            <h3 className="font-serif text-lg text-slate-500 mb-1">Start refining your diagnostic</h3>
            <p className="text-sm text-slate-400 mb-6">Ask anything about the report, or use the suggested prompts below</p>
            <div className="grid grid-cols-2 gap-2 max-w-lg mx-auto">
              {SUGGESTED_PROMPTS.map(p => (
                <button
                  key={p}
                  className="text-left text-xs p-3 bg-white border border-slate-200 rounded-xl text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition-all duration-150"
                  onClick={() => handleSend(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatHistory.map((msg, i) => (
          <ChatMessage key={i} msg={msg} />
        ))}

        {streaming && <StreamingMessage content={streaming} />}

        {isLoading && !streaming && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center">
              <Bot size={13} className="text-slate-500" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-card">
              <div className="flex gap-1 items-center h-5">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggested Chips (when conversation active) */}
      {chatHistory.length > 0 && !isLoading && (
        <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
          {SUGGESTED_PROMPTS.slice(0, 3).map(p => (
            <button
              key={p}
              className="shrink-0 text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-full text-slate-600 hover:border-blue-300 hover:text-blue-600 transition-all duration-150"
              onClick={() => handleSend(p)}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="card p-3 flex gap-2 items-end">
        <textarea
          ref={inputRef}
          className="flex-1 resize-none border-0 outline-none text-sm text-slate-700 placeholder-slate-400 bg-transparent min-h-[40px] max-h-32 py-2 px-1 font-sans leading-relaxed"
          placeholder="Ask about the recommendations, request refinements, or explore alternatives..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={isLoading}
        />
        <button
          className="flex-shrink-0 w-9 h-9 bg-blue-600 text-white rounded-xl flex items-center justify-center
            hover:bg-blue-700 active:scale-95 transition-all duration-150
            disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
          onClick={() => handleSend()}
          disabled={!input.trim() || isLoading}
        >
          <Send size={15} />
        </button>
      </div>
    </div>
  );
}
