import { useNetworkStore } from '../../mock/store';

export default function DevicesPage() {
  const lanDevices = useNetworkStore(s => s.lanDevices);

  const typeIcons: Record<string, string> = {
    router: '📡',
    computer: '💻',
    phone: '📱',
    iot: '🔌',
    unknown: '❓',
  };

  const typeLabels: Record<string, string> = {
    router: '路由器',
    computer: '电脑',
    phone: '手机',
    iot: 'IoT设备',
    unknown: '未知设备',
  };

  const onlineCount = lanDevices.filter(d => d.isOnline).length;

  return (
    <div className="space-y-4">
      {/* 概览 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50 text-center">
          <div className="text-2xl font-bold mono text-slate-200">{lanDevices.length}</div>
          <div className="text-xs text-slate-500">设备总数</div>
        </div>
        <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50 text-center">
          <div className="text-2xl font-bold mono text-emerald-400">{onlineCount}</div>
          <div className="text-xs text-slate-500">在线设备</div>
        </div>
        <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50 text-center">
          <div className="text-2xl font-bold mono text-slate-500">{lanDevices.length - onlineCount}</div>
          <div className="text-xs text-slate-500">离线设备</div>
        </div>
      </div>

      {/* 设备列表 */}
      <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-slate-300">局域网设备</h3>
          <button className="px-3 py-1.5 bg-emerald-500/20 text-emerald-400 text-xs rounded-lg hover:bg-emerald-500/30 transition-colors">
            🔄 扫描设备
          </button>
        </div>
        <div className="space-y-2">
          {lanDevices.map(device => (
            <div key={device.mac} className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-lg hover:bg-slate-800/50 transition-colors">
              <div className="text-xl">{typeIcons[device.deviceType]}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-200">{device.hostname}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${device.isOnline ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-700/50 text-slate-500'}`}>
                    {device.isOnline ? '在线' : '离线'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {device.ip} · {device.mac} · {device.vendor} · {typeLabels[device.deviceType]}
                </div>
              </div>
              {device.deviceType === 'unknown' && (
                <span className="text-[10px] px-2 py-0.5 bg-amber-500/15 text-amber-400 rounded">⚠ 新设备</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 安全提示 */}
      {lanDevices.some(d => d.deviceType === 'unknown' && d.isOnline) && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300">
          ⚠️ 发现未知设备接入局域网，建议检查是否为陌生设备，可考虑修改Wi-Fi密码
        </div>
      )}
    </div>
  );
}
