import { useNetworkStore } from '../../mock/store';
import { getScoreColor } from '../../mock/networkData';

export default function SubScores() {
  const hs = useNetworkStore(s => s.healthScore);

  const items = [
    { label: '延迟', score: hs.latency, icon: '⚡' },
    { label: '丢包', score: hs.packetLoss, icon: '📦' },
    { label: 'DNS', score: hs.dns, icon: '🔍' },
    { label: 'WiFi', score: hs.wifi, icon: '📶' },
    { label: '稳定', score: hs.stability, icon: '📊' },
  ];

  return (
    <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
      <h3 className="text-sm font-medium text-slate-300 mb-3">子评分</h3>
      <div className="space-y-3">
        {items.map(item => (
          <div key={item.label} className="flex items-center gap-3">
            <span className="text-sm w-5 text-center">{item.icon}</span>
            <span className="text-xs text-slate-400 w-8">{item.label}</span>
            <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${item.score}%`,
                  backgroundColor: getScoreColor(item.score),
                }}
              />
            </div>
            <span className="text-xs mono w-8 text-right" style={{ color: getScoreColor(item.score) }}>
              {item.score}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
