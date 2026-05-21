import { useNetworkStore } from '../../mock/store';

export default function DnsCheck() {
  const results = useNetworkStore(s => s.dnsCheckResults);

  const statusLabel = { fast: '极快', normal: '正常', slow: '较慢', timeout: '超时' };
  const statusColor = { fast: '#10B981', normal: '#3B82F6', slow: '#F59E0B', timeout: '#EF4444' };
  const maxTime = Math.max(...results.map(r => r.responseTime));

  return (
    <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
      <h3 className="text-sm font-medium text-slate-300 mb-4">DNS 健康检查</h3>
      <div className="space-y-3">
        {results.map(r => (
          <div key={r.ip} className="flex items-center gap-3">
            <div className="w-28 shrink-0">
              <div className="text-xs text-slate-300">{r.server}</div>
              <div className="text-[10px] mono text-slate-500">{r.ip}</div>
            </div>
            <div className="flex-1">
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(5, (r.responseTime / maxTime) * 100)}%`,
                    backgroundColor: statusColor[r.status],
                  }}
                />
              </div>
            </div>
            <div className="w-20 text-right shrink-0">
              <span className="text-xs mono text-slate-300">{r.responseTime.toFixed(0)}ms</span>
              <span className="text-[10px] ml-1" style={{ color: statusColor[r.status] }}>{statusLabel[r.status]}</span>
            </div>
          </div>
        ))}
      </div>
      {results.some(r => r.status === 'slow' || r.status === 'timeout') && (
        <div className="mt-3 p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-300">
          💡 切换到 114.114.114.114 或 223.5.5.5 可大幅提升 DNS 解析速度
        </div>
      )}
    </div>
  );
}
