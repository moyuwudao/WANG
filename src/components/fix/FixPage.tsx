import { useState } from 'react';
import { useNetworkStore, applyFix } from '../../mock/store';
import { getSeverityColor } from '../../mock/networkData';
import type { FixSuggestion } from '../../mock/types';

export default function FixPage() {
  const fixSuggestions = useNetworkStore(s => s.fixSuggestions);
  const fixHistory = useNetworkStore(s => s.fixHistory);
  const [showHistory, setShowHistory] = useState(false);

  const red = fixSuggestions.filter(f => f.severity === 'red');
  const yellow = fixSuggestions.filter(f => f.severity === 'yellow');
  const greenCount = fixSuggestions.length === 0 ? 6 : 0;

  const handleApply = (fixId: string) => {
    applyFix(fixId);
  };

  return (
    <div className="space-y-4">
      {/* 切换 */}
      <div className="flex items-center gap-3">
        <h3 className="text-sm font-medium text-slate-300 flex-1">修复建议</h3>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${showHistory ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800/50 text-slate-400 hover:text-slate-200'}`}
        >
          {showHistory ? '返回修复建议' : '修复历史'}
        </button>
      </div>

      {showHistory ? (
        <FixHistoryList history={fixHistory} />
      ) : (
        <>
          {/* 紧急 */}
          {red.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs text-red-400 font-medium">🔴 紧急修复 ({red.length})</div>
              {red.map(f => <FixCard key={f.id} fix={f} onApply={handleApply} />)}
            </div>
          )}

          {/* 优化 */}
          {yellow.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs text-amber-400 font-medium">🟡 优化建议 ({yellow.length})</div>
              {yellow.map(f => <FixCard key={f.id} fix={f} onApply={handleApply} />)}
            </div>
          )}

          {/* 一切正常 */}
          {fixSuggestions.length === 0 && (
            <div className="bg-slate-900/60 rounded-xl p-8 border border-slate-800/50 text-center">
              <div className="text-3xl mb-2">✅</div>
              <div className="text-sm text-emerald-400 mb-1">一切正常</div>
              <div className="text-xs text-slate-500">当前网络状态良好，无需修复</div>
              <div className="flex flex-wrap gap-2 mt-3 justify-center">
                {['延迟', '丢包', 'DNS', 'WiFi', '网关', '稳定性'].map(item => (
                  <span key={item} className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[11px] rounded">{item}正常</span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function FixCard({ fix, onApply }: { fix: FixSuggestion; onApply: (id: string) => void }) {
  const sevColors = { red: 'border-red-500/30 bg-red-500/5', yellow: 'border-amber-500/30 bg-amber-500/5', green: 'border-emerald-500/30 bg-emerald-500/5' };
  const btnColors = { red: 'bg-red-500/20 text-red-300 hover:bg-red-500/30', yellow: 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30', green: 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30' };

  return (
    <div className={`rounded-xl p-4 border ${sevColors[fix.severity]}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <h4 className="text-sm text-slate-200">{fix.title}</h4>
          <p className="text-xs text-slate-500 mt-1">{fix.description}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[10px] text-slate-600">
              {fix.fixType === 'one_click' ? '⚡ 一键修复' : fix.fixType === 'guided' ? '📋 引导修复' : '📖 手动操作'}
            </span>
            <span className="text-[10px] text-slate-600">
              风险: {fix.riskLevel === 'low' ? '🟢低' : fix.riskLevel === 'medium' ? '🟡中' : '🔴高'}
            </span>
            {fix.isReversible && <span className="text-[10px] text-slate-600">↩️ 可撤销</span>}
          </div>
        </div>
        {!fix.isApplied ? (
          <button
            onClick={() => onApply(fix.id)}
            className={`px-3 py-1.5 text-xs rounded-lg transition-colors shrink-0 ${btnColors[fix.severity]}`}
          >
            {fix.fixType === 'one_click' ? '一键修复' : '查看详情'}
          </button>
        ) : (
          <span className="px-3 py-1.5 text-xs rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">✓ 已修复</span>
        )}
      </div>
    </div>
  );
}

function FixHistoryList({ history }: { history: any[] }) {
  return (
    <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
      <div className="space-y-2">
        {history.map(h => (
          <div key={h.id} className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-lg">
            <span className={`text-sm ${h.result === 'success' ? 'text-emerald-400' : h.result === 'partial' ? 'text-amber-400' : 'text-red-400'}`}>
              {h.result === 'success' ? '✓' : h.result === 'partial' ? '◐' : '✕'}
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-slate-300 truncate">{h.fixTitle}</div>
              <div className="text-[10px] text-slate-500">{h.appliedAt}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[10px] text-slate-500">健康评分变化</div>
              <div className="text-xs mono">
                <span className="text-red-400">{h.healthBefore}</span>
                <span className="text-slate-600"> → </span>
                <span className="text-emerald-400">{h.healthAfter}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
