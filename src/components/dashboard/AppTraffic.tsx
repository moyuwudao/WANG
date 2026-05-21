import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useNetworkStore, formatSpeed } from '../../mock/store';

export default function AppTraffic() {
  const appTraffic = useNetworkStore(s => s.appTraffic);

  const data = appTraffic.map(app => ({
    name: app.name,
    value: +(app.download / 1_000_000).toFixed(1),
  }));

  return (
    <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
      <h3 className="text-sm font-medium text-slate-300 mb-3">应用流量 Top 5</h3>
      <div className="flex items-start gap-4">
        <div className="w-28 h-28 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data.slice(0, 5)} dataKey="value" cx="50%" cy="50%" innerRadius={24} outerRadius={44} paddingAngle={2}>
                {appTraffic.slice(0, 5).map((app, i) => (
                  <Cell key={i} fill={app.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8, fontSize: 11 }}
                formatter={(v: number) => `${v} Mbps`}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex-1 space-y-2">
          {appTraffic.slice(0, 5).map(app => (
            <div key={app.name} className="flex items-center gap-2">
              <span className="text-xs">{app.icon}</span>
              <span className="text-xs text-slate-300 flex-1 truncate">{app.name}</span>
              <span className="text-[11px] mono text-slate-400">
                {formatSpeed(app.download + app.upload)}
              </span>
              <div className="w-12 h-1 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, (app.download / appTraffic[0].download) * 100)}%`,
                    backgroundColor: app.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
