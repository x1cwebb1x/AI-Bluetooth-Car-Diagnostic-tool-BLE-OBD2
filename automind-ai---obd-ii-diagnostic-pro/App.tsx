
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { 
  Activity, Bluetooth, Cpu, Zap, Car, AlertCircle, RefreshCcw, Send, Settings, 
  Terminal, Usb, Database, Info, X, ShieldCheck, Layers, Lock, Unlock, 
  Monitor, Smartphone, Globe, Gauge as GaugeIcon, Rocket, FileText, 
  ShieldAlert, ShoppingCart, CheckCircle, TrendingUp, MessageSquare
} from 'lucide-react';
import { OBDSensorData, DiagnosticCode, DiagnosticReport, ConnectionStatus } from './types';
import { OBDService } from './services/obdService';
import { getAIDiagnosis, startNewChatSession } from './services/geminiService';
import Gauge from './components/Gauge';
import DiagnosticPanel from './components/DiagnosticPanel';
import RawDataStream from './components/RawDataStream';
import AIChatPanel from './components/AIChatPanel';

const obd = OBDService.getInstance();

const App: React.FC = () => {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [currentData, setCurrentData] = useState<OBDSensorData | null>(null);
  const [activeCodes, setActiveCodes] = useState<DiagnosticCode[]>([]);
  const [symptoms, setSymptoms] = useState('');
  const [report, setReport] = useState<DiagnosticReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [connectionMode, setConnectionMode] = useState<'SIM' | 'BT' | 'USB' | null>(null);
  const [showStoreChecklist, setShowStoreChecklist] = useState(false);
  const [isPerformanceMode, setIsPerformanceMode] = useState(true);
  
  const pollRef = useRef<number>();

  const startPolling = useCallback(() => {
    const interval = isPerformanceMode ? 100 : 1000;
    pollRef.current = window.setInterval(() => {
      setCurrentData(prev => obd.generateSimulatedData(prev || undefined));
    }, interval);
  }, [isPerformanceMode]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
  }, []);

  useEffect(() => {
    if (connectionStatus === ConnectionStatus.CONNECTED) {
      stopPolling();
      startPolling();
      obd.setPerformanceMode(isPerformanceMode);
      startNewChatSession();
    }
    return () => stopPolling();
  }, [isPerformanceMode, connectionStatus, startPolling, stopPolling]);

  const handleConnectHardware = async (type: 'BT' | 'USB') => {
    setConnectionStatus(ConnectionStatus.CONNECTING);
    try {
      const success = type === 'BT' ? await obd.connectToDevice() : await obd.connectViaSerial();
      if (success) {
        setConnectionStatus(ConnectionStatus.CONNECTED);
        setConnectionMode(type);
        setActiveCodes(obd.getSimulatedCodes());
        startPolling();
      } else {
        setConnectionStatus(ConnectionStatus.DISCONNECTED);
      }
    } catch (error: any) {
      setConnectionStatus(ConnectionStatus.ERROR);
      alert(error.message);
    }
  };

  const handleDisconnect = () => {
    stopPolling();
    obd.disconnect();
    setConnectionStatus(ConnectionStatus.DISCONNECTED);
    setCurrentData(null);
    setActiveCodes([]);
    setConnectionMode(null);
  };

  const handleRunDiagnosis = async () => {
    if (!currentData) return;
    setIsAnalyzing(true);
    try {
      const diagnosis = await getAIDiagnosis(currentData, activeCodes, symptoms);
      setReport(diagnosis);
    } catch (error) {
      console.error(error);
      alert("AI Predictive Analysis failed.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 selection:bg-blue-500/30 overflow-x-hidden text-[#e5e7eb] bg-[#0a0a0b]">
      {showStoreChecklist && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-in zoom-in-95 duration-200">
          <div className="bg-[#1c1c1e] border border-white/10 rounded-3xl w-full max-w-xl p-8 shadow-2xl relative">
             <button onClick={() => setShowStoreChecklist(false)} className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-full">
                <X className="w-5 h-5 text-gray-500" />
             </button>
             <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
                <ShoppingCart className="w-6 h-6 text-emerald-500" />
                App Store Launchpad
             </h2>
             <div className="space-y-4">
                {[
                  { label: "Veepeak BLE Plus Driver", desc: "Optimized for high-bandwidth telemetry.", done: true },
                  { label: "AI Predictive Engine", desc: "Using Gemini 3 Pro for component forecasting.", done: true },
                  { label: "Real-Time Technician Chat", desc: "Interactive dialogue with sensor context.", done: true },
                  { label: "Privacy Policy", desc: "GDPR/CCPA compliance for vehicle data storage.", done: false },
                  { label: "Liability Disclaimer", desc: "Mechanical safety legal waiver.", done: true }
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
                    {item.done ? <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" /> : <div className="w-5 h-5 rounded-full border-2 border-white/10 shrink-0" />}
                    <div>
                      <h4 className="text-sm font-bold text-white">{item.label}</h4>
                      <p className="text-[11px] text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      )}

      <nav className="sticky top-0 z-50 bg-[#0a0a0b]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg shadow-[0_0_20px_rgba(37,99,235,0.4)]">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white">AutoMind <span className="text-blue-500">PRO</span></h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold -mt-1">STN-PLUS Engine</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className={`px-3 py-1 rounded-full border text-[10px] font-bold flex items-center gap-2 transition-all duration-300 ${
              connectionStatus === ConnectionStatus.CONNECTED 
                ? 'bg-green-500/10 text-green-500 border-green-500/20' 
                : 'bg-white/5 text-gray-500 border-white/5'
            }`}>
              <div className={`w-1.5 h-1.5 rounded-full ${connectionStatus === ConnectionStatus.CONNECTED ? 'bg-green-500 animate-pulse' : 'bg-gray-600'}`}></div>
              {connectionStatus}
            </div>
            
            {connectionStatus !== ConnectionStatus.CONNECTED ? (
              <button onClick={() => handleConnectHardware('BT')} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-black transition-all flex items-center gap-2 shadow-lg shadow-blue-900/20 active:scale-95 uppercase tracking-widest">
                <Bluetooth className="w-4 h-4" /> Link Veepeak
              </button>
            ) : (
              <button onClick={handleDisconnect} className="bg-white/5 hover:bg-red-500/10 hover:text-red-500 text-gray-300 px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 border border-white/10">
                <RefreshCcw className="w-4 h-4" /> Disconnect
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-[#161618] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-xs font-black text-gray-400 flex items-center gap-2 uppercase tracking-tighter">
                <Activity className="w-4 h-4 text-blue-500" /> Telemetry
              </h3>
              <div className="flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                 <span className="text-[10px] mono text-blue-500/80 uppercase font-bold">10Hz Stream</span>
              </div>
            </div>
            
            <div className="p-4 grid grid-cols-2 gap-3">
              <Gauge label="Engine RPM" value={currentData?.rpm || 0} unit="RPM" min={0} max={8000} />
              <Gauge label="Abs Load" value={currentData?.load || 0} unit="%" min={0} max={100} color="text-orange-400" />
              <Gauge label="Coolant" value={currentData?.coolantTemp || 0} unit="°C" min={0} max={120} color="text-emerald-400" />
              <Gauge label="V-System" value={currentData?.voltage || 0} unit="V" min={11} max={15} color="text-yellow-400" />
            </div>

            <div className="px-4 pb-4">
               <RawDataStream isActive={connectionStatus === ConnectionStatus.CONNECTED} />
            </div>
          </section>

          <AIChatPanel 
            currentData={currentData} 
            isConnected={connectionStatus === ConnectionStatus.CONNECTED} 
          />
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#161618] border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
            <h2 className="text-3xl font-black text-white mb-2 tracking-tighter uppercase">Diagnostic Command</h2>
            <p className="text-gray-400 text-sm mb-8 max-w-xl font-medium leading-relaxed">
              Synthesize sensory telemetry with AI-logic. Describe symptoms below or use the <strong>Master Tech Chat</strong> for interactive testing.
            </p>

            <div className="space-y-6">
              <textarea 
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Physical observations (noises, smells, hesitation)..."
                className="w-full bg-black/60 border border-white/5 rounded-2xl p-6 text-sm text-gray-200 focus:outline-none focus:border-blue-500/50 transition-all min-h-[100px] resize-none"
              />

              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  disabled={connectionStatus !== ConnectionStatus.CONNECTED || isAnalyzing}
                  onClick={handleRunDiagnosis}
                  className={`flex-1 flex items-center justify-center gap-3 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-sm transition-all ${
                    connectionStatus === ConnectionStatus.CONNECTED && !isAnalyzing
                    ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-500/30 active:scale-[0.98]'
                    : 'bg-white/5 text-gray-700 cursor-not-allowed border border-white/5'
                  }`}
                >
                  {isAnalyzing ? (
                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <Activity className="w-5 h-5" />
                  )}
                  Execute Full Scan
                </button>
                
                <button 
                  onClick={() => setShowStoreChecklist(true)}
                  className="flex items-center justify-center gap-3 px-10 py-5 rounded-2xl bg-white/5 border border-white/10 text-gray-400 font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all active:scale-[0.98]"
                >
                  <Rocket className="w-5 h-5" /> Store Setup
                </button>
              </div>
            </div>
          </div>

          <DiagnosticPanel report={report} loading={isAnalyzing} />
        </div>
      </main>

      <footer className="max-w-7xl mx-auto px-4 mt-12 mb-8 text-center border-t border-white/5 pt-8">
        <p className="text-[10px] text-gray-600 uppercase tracking-[0.5em] font-black opacity-30">
          AutoMind VCI PRO • Gemini Technician Core
        </p>
      </footer>
    </div>
  );
};

export default App;
