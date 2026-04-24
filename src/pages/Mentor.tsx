import React, { useState, useRef, useEffect } from 'react';
import { useAppState } from '../store/AppContext';
import { globalMentorChat } from '../services/aiService';
import { Send, User, Bot, Sparkles } from 'lucide-react';

const Mentor = () => {
  const { state } = useAppState();
  const [messages, setMessages] = useState<any[]>([
    { role: 'bot', content: "Hello! I am your Global Mentor. I've been watching your progress. How can I guide you today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await globalMentorChat(input, {
        level: state.user.level,
        exp: state.user.exp,
        totalTime: state.stats.totalTime,
        monkTime: state.stats.monkTime
      });
      setMessages(prev => [...prev, { role: 'bot', content: response }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'bot', content: "Sorry, I'm having trouble connecting right now. Keep studying!" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] bg-gray-50">
      <header className="p-4 bg-white border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-lg">
            <Sparkles size={20} />
          </div>
          <div>
            <h1 className="text-sm font-black text-gray-900 uppercase tracking-widest">Global Mentor</h1>
            <p className="text-[10px] text-green-500 font-bold uppercase">Online • Analyzing Stats</p>
          </div>
        </div>
      </header>

      <div className="flex-grow overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm flex gap-3 ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
            }`}>
              {msg.role === 'bot' && <Bot size={18} className="mt-1 flex-shrink-0 text-blue-600" />}
              <div>{msg.content}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white text-gray-400 rounded-2xl px-4 py-3 text-sm border border-gray-100 rounded-tl-none flex items-center gap-3">
              <Bot size={18} className="animate-bounce" />
              <span className="animate-pulse font-medium">Consulting the knowledge base...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-gray-100">
        <div className="relative">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask for advice, career tips, or motivation..."
            className="w-full bg-gray-100 rounded-2xl pl-4 pr-12 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all"
          />
          <button 
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 text-white p-2.5 rounded-xl disabled:bg-gray-300 shadow-md transition-all active:scale-90"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Mentor;
