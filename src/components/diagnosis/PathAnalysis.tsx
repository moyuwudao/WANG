import { useNetworkStore } from '../../mock/store';

export default function PathAnalysis() {
  const hops = useNetworkStore(s => s.tracerouteHops);

  const statusColors = { green: '#10B981', yellow: '#F59E0B', red: '#EF4444' };

  return (
    <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
      <h3 className="text-sm font-medium text-slate-300 mb-4">网络路径分析 → baidu.com</h3>

      <div className="relative">
        {hops.map((hop, i) => (
          <div key={hop.hop} className="flex items-start gap-3 pb-4 last:pb-0">
            {/* 竖线 + 节点 */}
            <div className="flex flex-col items-center w-6 shrink-0">
              <div
                className="w-3 h-3 rounded-full border-2"
                style={{ borderColor: statusColors[hop.status], backgroundColor: `${statusColors[hop.status]}30` }}
              />
              {i < hops.length - 1 && <div className="w-0.5 h-8" style={{ backgroundColor: `${statusColors[hop.status]}40` }} />}
            </div>
            {/* 信息 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Hop {hop.hop}</span>
                <span className="text-xs text-slate-300 truncate">{hop.hostname}</span>
              </div>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="text-[11px] mono text-slate-400">{hop.ip}</span>
                <span className="text-[11px] mono" style={{ color: statusColors[hop.status] }}>
                  {hop.avgLatency.toFixed(1)}ms
                </span>
                {hop.loss > 0 && (
                  <span className="text-[11px] mono text-red-400">丢包{hop.loss.toFixed(0)}%</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 瓶颈提示 */}
      {hops.some(h => h.status !== 'green') && (
        <div className="mt-3 p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-300">
          ⚠️ 检测到网络瓶颈：问题出在 ISP 网关到骨干网之间（Hop 3-4），可能是运营商线路拥堵
        </div>
      )}
    </div>
  );
}
