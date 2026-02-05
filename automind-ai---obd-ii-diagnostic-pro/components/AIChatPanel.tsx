
import React, { useState, useRef, useEffect } from 'react';
import { Send, Terminal, MessageSquare, User, Cpu, ChevronRight, Activity, Sparkles } from 'lucide-react';
import { ChatMessage, OBDSensorData } from '../types';
import { sendMessageToAIChat } from '../services/geminiService';

interface AIChatPanelProps {
  currentData: OBDSensorData | null;
  isConnected: boolean;
}

const AIChatPanel: React.FC<AIChatPanelProps> = ({ currentData, isConnected }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!inputValue.trim() || !currentData || isTyping) return;

    const userMessage: ChatMessage = {
      role: 'user',
      text: inputValue,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Initial placeholder for streaming
    const aiMessageIndex = messages.length + 1;
    setMessages(prev => [...prev, { role: 'model', text: '', timestamp: Date.now() }]);

    try {
      await sendMessageToAIChat(inputValue, currentData, (updatedText) => {
        setMessages(prev => {
          const newMsgs = [...prev];
          newMsgs[newMsgs.length - 1] = { 
            role: 'model', 
            text: updatedText, 
            timestamp: Date.now() 
          };
          return newMsgs;
        });
      });
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <section className="bg-[#161618] border border-white/10 rounded-2xl flex flex-col h-[600px] shadow-2xl overflow-hidden relative group">
      <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600/20 rounded-lg">
            <MessageSquare className="w-4 h-4 text-blue-500" />
          </div>
          <div>
            <h3 className="text-xs font-black text-white uppercase tracking-widest">Master Tech Chat</h3>
            <p className="text-[9px] text-blue-400 font-mono animate-pulse">
              {isConnected ? 'VCI Plus Link Active' : 'Offline - Awaiting VCI'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <Activity className="w-3 h-3 text-gray-600" />
           <span className="text-[9px] font-bold text-gray-500 uppercase tracking-tighter">Real-Time Context</span>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] bg-fixed"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <Sparkles className="w-12 h-12 text-blue-500/20 mb-4" />
            <h4 className="text-gray-400 font-bold text-sm mb-2">Initialize Technical Dialogue</h4>
            <p className="text-[11px] text-gray-600 max-w-[200px] leading-relaxed">
              Ask about sensor correlations or request a step-by-step diagnostic test.
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-zinc-800' : 'bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.3)]'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4 text-gray-400" /> : <Cpu className="w-4 h-4 text-white" />}
              </div>
              <div className={`p-4 rounded-2xl text-xs font-medium leading-relaxed shadow-lg ${
                msg.role === 'user' 
                ? 'bg-zinc-800 text-gray-200 rounded-tr-none border border-white/5' 
                : 'bg-white/5 text-blue-100 rounded-tl-none border border-blue-500/20 backdrop-blur-sm'
              }`}>
                {msg.text || (isTyping && i === messages.length - 1 ? <div className="flex gap-1"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></div><div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce delay-75"></div><div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce delay-150"></div></div> : null)}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-black/40 border-t border-white/5">
        <div className="relative">
          <input 
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={!isConnected || isTyping}
            placeholder={isConnected ? "Ask Tech Support..." : "Connect hardware to chat..."}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-xs text-white focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-gray-700 disabled:opacity-50"
          />
          <button 
            onClick={handleSend}
            disabled={!isConnected || isTyping || !inputValue.trim()}
            className="absolute right-2 top-1.5 p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all disabled:opacity-50 disabled:bg-zinc-800"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between px-1">
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-1.5 group cursor-help">
                <Terminal className="w-3 h-3 text-gray-600" />
                <span className="text-[9px] font-bold text-gray-600 uppercase">Snapshot v1.02</span>
             </div>
          </div>
          <span className="text-[9px] text-gray-700 font-mono italic">AI is Monitoring Live Stream</span>
        </div>
      </div>
    </section>
  );
};

export default AIChatPanel;
