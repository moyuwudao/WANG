import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { useNetworkStore } from '../../mock/store';
import type { AlertRule } from '../../mock/types';

export default function MonitorPage() {
  const [tab, setTab] = useState<'trend' | 'alerts'>('trend');

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => setTab('trend')} className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${tab === 'trend' ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}>
          📈 趋势分析
        </button>
        <button onClick={() => setTab('alerts')} className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${tab === 'alerts' ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}>
          🔔 告警规则
        </button>
      </div>

      {tab === 'trend' ? <TrendTab /> : <AlertsTab />}
    </div>
  );
}

function TrendTab() {
  const speedHistory = useNetworkStore(s => s.speedHistory);

  // 生成模拟趋势数据（24小时）
  const trendData = Array.from({ length: 48 }, (_, i) => {
    const hour = i / 2;
    const base = 85 + 10 * Math.sin(hour / 6);
    return {
      time: `${Math.floor(hour).toString().padStart(2, '0')}:${hour % 1 === 0 ? '00' : '30'}`,
      延迟: Math.max(1, 18 + 15 * Math.sin(hour / 4) + Math.random() * 5),
      丢包: Math.max(0, 0.2 + 0.5 * Math.random()),
      DNS: Math.max(1, 35 + 20 * Math.sin(hour / 5) + Math.random() * 10),
      评分: Math.min(100, Math.max(50, 85 + 8 * Math.sin(hour / 8) + (Math.random() - 0.5) * 10)),
    };
  });

  return (
    <div className="space-y-4">
      {/* 健康评分趋势 */}
      <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
        <h3 className="text-sm font-medium text-slate-300 mb-3">健康评分趋势（24小时）</h3>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={trendData}>
            <defs>
              <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748B' }} interval={7} />
            <YAxis tick={{ fontSize: 10, fill: '#64748B' }} width={30} domain={[40, 100]} />
            <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }} />
            <Area type="monotone" dataKey="评分" stroke="#10B981" fill="url(#scoreGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* 指标趋势 */}
      <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
        <h3 className="text-sm font-medium text-slate-300 mb-3">指标详情（24小时）</h3>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={trendData}>
            <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748B' }} interval={7} />
            <YAxis tick={{ fontSize: 10, fill: '#64748B' }} width={30} />
            <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }} />
            <Line type="monotone" dataKey="延迟" stroke="#3B82F6" strokeWidth={1.5} dot={false} />
            <Line type="monotone" dataKey="DNS" stroke="#F59E0B" strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 数据统计 */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: '平均延迟', value: '22ms', color: '#3B82F6' },
          { label: '平均丢包', value: '0.2%', color: '#10B981' },
          { label: '平均DNS', value: '38ms', color: '#F59E0B' },
          { label: '异常次数', value: '3次', color: '#EF4444' },
        ].map(s => (
          <div key={s.label} className="bg-slate-900/60 rounded-lg p-3 border border-slate-800/50 text-center">
            <div className="text-[10px] text-slate-500 mb-1">{s.label}</div>
            <div className="text-lg font-bold mono" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AlertsTab() {
  const alertRules = useNetworkStore(s => s.alertRules);
  const alertLogs = useNetworkStore(s => s.alertLogs);
  const [rules, setRules] = useState(alertRules);

  const toggleRule = (id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  return (
    <div className="space-y-4">
      {/* 告警规则 */}
      <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
        <h3 className="text-sm font-medium text-slate-300 mb-3">告警规则</h3>
        <div className="space-y-2">
          {rules.map(rule => (
            <div key={rule.id} className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-lg">
              <button
                onClick={() => toggleRule(rule.id)}
                className={`w-8 h-4 rounded-full transition-colors relative ${rule.enabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
              >
                <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${rule.enabled ? 'left-4' : 'left-0.5'}`} />
              </button>
              <div className="flex-1">
                <div className="text-xs text-slate-300">{rule.name}</div>
                <div className="text-[10px] text-slate-500">
                  {rule.metric} {rule.operator} {rule.threshold} 持续{rule.duration}s
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 最近告警 */}
      <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
        <h3 className="text-sm font-medium text-slate-300 mb-3">最近告警</h3>
        {alertLogs.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-500">暂无告警记录</div>
        ) : (
          <div className="space-y-2">
            {alertLogs.map(log => (
              <div key={log.id} className={`flex items-center gap-3 p-2.5 rounded-lg ${log.isRead ? 'bg-slate-800/20' : 'bg-amber-500/5 border border-amber-500/20'}`}>
                <span className={`w-2 h-2 rounded-full ${log.isRead ? 'bg-slate-600' : 'bg-amber-400'}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-slate-300">{log.ruleName}</div>
                  <div className="text-[10px] text-slate-500">{log.timestamp} · {log.metric}={log.value} (阈值{log.threshold})</div>
                </div>
                {!log.isRead && <span className="text-[10px] text-amber-400">新</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
