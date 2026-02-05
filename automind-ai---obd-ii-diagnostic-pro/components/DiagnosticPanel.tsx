
import React from 'react';
import { DiagnosticReport } from '../types';
import { AlertTriangle, CheckCircle2, Info, Wrench, DollarSign, Clock, ShieldAlert, Zap, TrendingUp } from 'lucide-react';

interface DiagnosticPanelProps {
  report: DiagnosticReport | null;
  loading: boolean;
}

const DiagnosticPanel: React.FC<DiagnosticPanelProps> = ({ report, loading }) => {
  if (loading) {
    return (
      <div className="bg-[#161618] border border-white/5 rounded-2xl p-12 flex flex-col items-center justify-center min-h-[500px] relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-500/5 animate-pulse"></div>
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-20 h-20 border-t-4 border-r-4 border-blue-500 rounded-full animate-spin"></div>
          <div className="mt-8 text-center">
            <h3 className="text-xl font-black text-white uppercase tracking-widest mb-2">Analyzing Telemetry</h3>
            <p className="text-sm text-blue-400 font-mono animate-pulse">Gemini 3 Pro Processing 10Hz VCI Stream...</p>
          </div>
          <div className="mt-12 grid grid-cols-3 gap-4 w-full max-w-sm">
             {[1,2,3].map(i => <div key={i} className="h-1 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-blue-500 animate-[loading_2s_infinite]" style={{animationDelay: `${i*0.3}s`}}></div></div>)}
          </div>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="bg-[#161618] border border-dashed border-white/10 rounded-2xl p-12 flex flex-col items-center justify-center text-center">
        <div className="p-4 bg-white/5 rounded-full mb-4">
          <Zap className="w-8 h-8 text-blue-500/50" />
        </div>
        <h3 className="text-xl font-semibold text-gray-300">VCI Ready for Scan</h3>
        <p className="text-gray-500 max-w-sm mt-2 font-medium">
          Connect your Veepeak BLE Plus to begin high-bandwidth predictive analysis.
        </p>
      </div>
    );
  }

  const severityColors = {
    low: 'bg-green-500/10 text-green-500 border-green-500/20',
    medium: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    high: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    critical: 'bg-red-500/10 text-red-500 border-red-500/20'
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Predictive Health Section */}
      <section className="bg-blue-600/5 border border-blue-500/20 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-10">
          <TrendingUp className="w-24 h-24 text-blue-500" />
        </div>
        <h3 className="text-xs font-black text-blue-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
          <Zap className="w-4 h-4" /> Predictive Component Health
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {report.predictions.map((pred, i) => (
            <div key={i} className="bg-black/40 border border-white/5 p-4 rounded-xl">
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-bold text-white">{pred.component}</span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded ${pred.probability > 0.7 ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>
                  {Math.round(pred.probability * 100)}% RISK
                </span>
              </div>
              <div className="text-[11px] text-gray-400 mb-2 leading-relaxed">{pred.reasoning}</div>
              <div className="flex items-center gap-2 text-[9px] font-bold text-gray-500 uppercase tracking-widest">
                <Clock className="w-3 h-3" /> Est. Failure: {pred.timeframe}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="bg-[#161618] border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/5 bg-gradient-to-r from-blue-500/5 to-transparent">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-white flex items-center gap-2 tracking-tighter">
                Diagnostic Analysis
                <span className={`text-[10px] uppercase tracking-widest px-3 py-1 rounded-full border ${severityColors[report.severity]}`}>
                  {report.severity} Priority
                </span>
              </h2>
              <p className="text-gray-400 mt-1 font-medium">{report.summary}</p>
            </div>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-500" /> Root Cause Identification
              </h3>
              <div className="bg-white/5 border border-white/5 p-5 rounded-2xl">
                <p className="text-gray-200 leading-relaxed font-medium">{report.rootCause}</p>
              </div>
            </section>

            <section>
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Wrench className="w-4 h-4 text-blue-500" /> Remediation Plan
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {report.recommendedActions.map((action, i) => (
                  <div key={i} className="flex items-start gap-3 bg-white/5 p-4 rounded-xl border border-white/5 hover:border-blue-500/30 transition-colors">
                    <CheckCircle2 className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                    <span className="text-xs text-gray-300 font-medium leading-tight">{action}</span>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Info className="w-4 h-4 text-indigo-500" /> Technical Data Correlation
              </h3>
              <div className="bg-black/40 border border-white/5 p-5 rounded-2xl">
                <p className="text-xs text-gray-400 font-medium leading-relaxed whitespace-pre-line opacity-80">
                  {report.technicalAnalysis}
                </p>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <div className="bg-white/5 border border-white/5 p-6 rounded-2xl space-y-6">
               <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-500/10 rounded-xl">
                    <DollarSign className="w-6 h-6 text-green-500" />
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Est. Cost</div>
                    <div className="text-xl font-black text-white tracking-tight">{report.estimatedCostRange}</div>
                  </div>
               </div>
               <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-500/10 rounded-xl">
                    <Clock className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Repair Urgency</div>
                    <div className="text-xl font-black text-white tracking-tight">{report.urgency}</div>
                  </div>
               </div>
            </div>

            <div className="bg-orange-500/10 border border-orange-500/20 p-5 rounded-2xl">
              <h4 className="text-[10px] font-black text-orange-400 uppercase mb-2 tracking-widest flex items-center gap-2">
                <ShieldAlert className="w-3 h-3" /> Master Technician Advisory
              </h4>
              <p className="text-[11px] text-gray-400 font-medium italic leading-relaxed">
                "Plus-Bandwidth stream shows intermittent voltage drops. Correlate with fuel pressure if symptoms persist. Do not clear codes before verifying cold start STFT."
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiagnosticPanel;
