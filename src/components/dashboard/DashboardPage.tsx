import { useNetworkStore, injectAnomaly, formatSpeed } from '../../mock/store';
import SpeedChart from './SpeedChart';
import SubScores from './SubScores';
import AppTraffic from './AppTraffic';
import { getScoreColor } from '../../mock/networkData';

export default function DashboardPage() {
  const metrics = useNetworkStore(s => s.metrics);
  const healthScore = useNetworkStore(s => s.healthScore);
  const currentSpeed = useNetworkStore(s => s.currentSpeed);
  const scoreColor = getScoreColor(healthScore.overall);
  const scoreLabel = healthScore.overall >= 90 ? '健康' : healthScore.overall >= 70 ? '轻微异常' : healthScore.overall >= 50 ? '存在问题' : '严重故障';

  // SVG 圆环
  const r = 54;
  const c = 2 * Math.PI * r;
  const offset = c - (healthScore.overall / 100) * c;

  return (
    <div className="space-y-4">
      {/* 健康 + 速率 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 健康评分圆环 */}
        <div className="bg-slate-900/60 rounded-xl p-5 border border-slate-800/50 flex flex-col items-center justify-center">
          <div className="text-xs text-slate-500 mb-2">网络健康</div>
          <div className="relative w-36 h-36">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
              <circle cx="64" cy="64" r={r} fill="none" stroke="#1E293B" strokeWidth="10" />
              <circle
                cx="64" cy="64" r={r} fill="none"
                stroke={scoreColor}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={c}
                strokeDashoffset={offset}
                className="transition-all duration-1000"
                style={{ filter: `drop-shadow(0 0 6px ${scoreColor}40)` }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold mono" style={{ color: scoreColor }}>{healthScore.overall}</span>
              <span className="text-[11px] text-slate-500 mt-0.5">{scoreLabel}</span>
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-500">📶 MyHome-5G · Wi-Fi 5GHz</div>
        </div>

        {/* 速率 + 关键指标 */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
              <div className="text-xs text-slate-500 mb-1">↓ 下载速率</div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold mono text-emerald-400">
                  {(currentSpeed.download / 1_000_000).toFixed(1)}
                </span>
                <span className="text-xs text-slate-500">Mbps</span>
              </div>
            </div>
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
              <div className="text-xs text-slate-500 mb-1">↑ 上传速率</div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold mono text-blue-400">
                  {(currentSpeed.upload / 1_000_000).toFixed(1)}
                </span>
                <span className="text-xs text-slate-500">Mbps</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: '延迟', value: `${metrics.latency.toFixed(0)}ms`, sc: healthScore.latency },
              { label: '丢包', value: `${metrics.packetLoss.toFixed(1)}%`, sc: healthScore.packetLoss },
              { label: 'DNS', value: `${metrics.dnsTime.toFixed(0)}ms`, sc: healthScore.dns },
              { label: 'WiFi', value: `${metrics.wifiSignal.toFixed(0)}dBm`, sc: healthScore.wifi },
            ].map(m => (
              <div key={m.label} className="bg-slate-900/60 rounded-lg p-3 border border-slate-800/50 text-center">
                <div className="text-[10px] text-slate-500 mb-1">{m.label}</div>
                <div className="text-sm font-bold mono" style={{ color: getScoreColor(m.sc) }}>{m.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 速率曲线 */}
      <SpeedChart />

      {/* 子评分 + 应用流量 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SubScores />
        <AppTraffic />
      </div>

      {/* 异常模拟 */}
      <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
        <h3 className="text-sm font-medium text-slate-300 mb-3">🧪 异常模拟（演示用）</h3>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => injectAnomaly('latency_spike', 15000)} className="px-3 py-1.5 bg-red-500/15 text-red-400 text-xs rounded-lg hover:bg-red-500/25 transition-colors">模拟延迟突增</button>
          <button onClick={() => injectAnomaly('dns_slow', 20000)} className="px-3 py-1.5 bg-amber-500/15 text-amber-400 text-xs rounded-lg hover:bg-amber-500/25 transition-colors">模拟DNS变慢</button>
          <button onClick={() => injectAnomaly('packet_loss', 12000)} className="px-3 py-1.5 bg-orange-500/15 text-orange-400 text-xs rounded-lg hover:bg-orange-500/25 transition-colors">模拟丢包</button>
          <button onClick={() => injectAnomaly('wifi_weak', 15000)} className="px-3 py-1.5 bg-purple-500/15 text-purple-400 text-xs rounded-lg hover:bg-purple-500/25 transition-colors">模拟WiFi弱</button>
          <button onClick={() => injectAnomaly('disconnect', 8000)} className="px-3 py-1.5 bg-red-500/15 text-red-300 text-xs rounded-lg hover:bg-red-500/25 transition-colors">模拟断网</button>
        </div>
      </div>
    </div>
  );
}
