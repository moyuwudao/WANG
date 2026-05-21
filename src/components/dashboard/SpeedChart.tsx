import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useNetworkStore, formatSpeed } from '../../mock/store';

export default function SpeedChart() {
  const speedHistory = useNetworkStore(s => s.speedHistory);

  const data = speedHistory.map(s => ({
    time: new Date(s.timestamp).toLocaleTimeString('zh-CN', { minute: '2-digit', second: '2-digit' }),
    下载: +(s.download / 1_000_000).toFixed(1),
    上传: +(s.upload / 1_000_000).toFixed(1),
  }));

  const currentSpeed = useNetworkStore(s => s.currentSpeed);

  return (
    <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-slate-300">实时速率</h3>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            ↓ {formatSpeed(currentSpeed.download)}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            ↑ {formatSpeed(currentSpeed.upload)}
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={140}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="dlGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="ulGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748B' }} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 10, fill: '#64748B' }} width={35} unit="M" />
          <Tooltip
            contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#94A3B8' }}
            itemStyle={{ color: '#E2E8F0' }}
          />
          <Area type="monotone" dataKey="下载" stroke="#10B981" fill="url(#dlGrad)" strokeWidth={2} />
          <Area type="monotone" dataKey="上传" stroke="#3B82F6" fill="url(#ulGrad)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
