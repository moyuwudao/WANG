import { useState } from 'react';
import { useNetworkStore } from '../../mock/store';
import { getSeverityColor, getSeverityLabel } from '../../mock/networkData';
import PathAnalysis from './PathAnalysis';
import DnsCheck from './DnsCheck';
import type { DiagnosisItem } from '../../mock/types';

export default function DiagnosisPage() {
  const diagnoses = useNetworkStore(s => s.diagnoses);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [showFull, setShowFull] = useState(false);

  const handleFullDiagnosis = () => {
    setIsDiagnosing(true);
    setTimeout(() => setIsDiagnosing(false), 3000);
  };

  const severityOrder: Record<string, number> = { red: 0, orange: 1, yellow: 2, green: 3 };
  const sorted = [...diagnoses].sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  const SevIcon = ({ s }: { s: DiagnosisItem['severity'] }) => {
    const colors = { green: 'bg-emerald-400', yellow: 'bg-amber-400', orange: 'bg-orange-400', red: 'bg-red-400' };
    return <span className={`w-2.5 h-2.5 rounded-full inline-block ${colors[s]}`} />;
  };

  return (
    <div className="space-y-4">
      {/* 诊断结果 */}
      <div className="bg-slate-900/60 rounded-xl p-5 border border-slate-800/50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-slate-300">智能诊断</h3>
          <button
            onClick={handleFullDiagnosis}
            disabled={isDiagnosing}
            className="px-4 py-2 bg-emerald-500/20 text-emerald-400 text-xs rounded-lg hover:bg-emerald-500/30 transition-colors disabled:opacity-50"
          >
            {isDiagnosing ? '诊断中...' : '🔄 开始全面诊断'}
          </button>
        </div>

        {isDiagnosing ? (
          <div className="space-y-3">
            {['检测延迟...', '检测丢包...', '检测DNS...', '检测WiFi信号...', '检测网关...'].map((step, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-slate-400">
                <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                <span>{step}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {sorted.map(d => (
              <div key={d.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-colors">
                <SevIcon s={d.severity} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-200">{d.title}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: `${getSeverityColor(d.severity)}20`, color: getSeverityColor(d.severity) }}>
                      {getSeverityLabel(d.severity)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{d.description}</p>
                  {d.suggestion && <p className="text-xs text-emerald-400/70 mt-1">💡 {d.suggestion}</p>}
                </div>
                <span className="text-sm mono text-slate-400 shrink-0">{d.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 路径分析 + DNS 检查 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PathAnalysis />
        <DnsCheck />
      </div>
    </div>
  );
}
