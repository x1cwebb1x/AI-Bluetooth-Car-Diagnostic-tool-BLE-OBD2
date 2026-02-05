
import React, { useEffect, useState, useRef } from 'react';
import { Share2 } from 'lucide-react';

interface RawDataStreamProps {
  isActive: boolean;
}

const RawDataStream: React.FC<RawDataStreamProps> = ({ isActive }) => {
  const [logs, setLogs] = useState<string[]>([]);
  const [activeBus, setActiveBus] = useState<'HS' | 'MS'>('HS');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isActive) return;

    const commands = activeBus === 'HS' 
      ? ['01 0C', '01 0D', '01 05', '01 11', '01 04'] 
      : ['22 04 01', '22 04 FE', '10 03', '22 05 06'];
      
    const responses = activeBus === 'HS'
      ? ['41 0C 0C 80', '41 0D 00', '41 05 5E', '41 11 2D', '41 04 32']
      : ['62 04 01 FF', '62 04 FE 00', '50 03', '62 05 06 1A'];

    const interval = setInterval(() => {
      const idx = Math.floor(Math.random() * commands.length);
      const newLog = `[${activeBus}-CAN] > ${commands[idx]}\n[${activeBus}-CAN] < ${responses[idx]}`;
      setLogs(prev => [...prev.slice(-15), newLog]);
    }, 1200);

    return () => clearInterval(interval);
  }, [isActive, activeBus]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-black/60 border border-white/5 rounded-xl p-3 h-52 overflow-hidden flex flex-col">
      <div className="flex justify-between items-center mb-2 border-b border-white/5 pb-2">
        <div className="flex items-center gap-2">
           <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-blue-500 animate-pulse' : 'bg-gray-700'}`}></div>
           <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Serial Bus Activity</span>
        </div>
        <div className="flex bg-white/5 rounded-md p-0.5 border border-white/5">
           <button 
             onClick={() => setActiveBus('HS')}
             className={`px-2 py-0.5 text-[8px] font-black rounded transition-all ${activeBus === 'HS' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-500'}`}
           >
             HS-CAN
           </button>
           <button 
             onClick={() => setActiveBus('MS')}
             className={`px-2 py-0.5 text-[8px] font-black rounded transition-all ${activeBus === 'MS' ? 'bg-orange-600 text-white shadow-sm' : 'text-gray-500'}`}
           >
             MS-CAN
           </button>
        </div>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto mono text-[10px] text-blue-400/80 space-y-1 leading-tight scrollbar-hide pt-1">
        {isActive ? logs.map((log, i) => (
          <div key={i} className={`whitespace-pre-wrap border-l-2 pl-2 py-0.5 ${log.includes('MS-CAN') ? 'border-orange-500/30' : 'border-blue-500/30'}`}>{log}</div>
        )) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-700 italic gap-2">
            <Share2 className="w-4 h-4 opacity-20" />
            <span className="text-[9px]">Awaiting VCI handshake...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default RawDataStream;
