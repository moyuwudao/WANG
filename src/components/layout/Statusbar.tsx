import { useNetworkStore } from '../../mock/store';
import { formatSpeed } from '../../mock/networkData';

export default function Statusbar() {
  const currentSpeed = useNetworkStore(s => s.currentSpeed);
  const healthScore = useNetworkStore(s => s.healthScore.overall);
  const connectionName = useNetworkStore(s => s.connectionName);
  const connectionType = useNetworkStore(s => s.connectionType);
  const sceneMode = useNetworkStore(s => s.sceneMode);

  const scoreColor = healthScore >= 90 ? 'text-emerald-400' : healthScore >= 70 ? 'text-amber-400' : healthScore >= 50 ? 'text-orange-400' : 'text-red-400';
  const dotColor = healthScore >= 90 ? 'bg-emerald-400' : healthScore >= 70 ? 'bg-amber-400' : healthScore >= 50 ? 'bg-orange-400' : 'bg-red-400';
  const sceneLabels: Record<string, string> = { auto: '自动', gaming: '游戏', video: '视频', download: '下载', office: '办公' };

  return (
    <footer className="h-8 bg-slate-900/90 border-t border-slate-800 flex items-center px-4 text-[11px] gap-6 shrink-0">
      <div className="flex items-center gap-1.5">
        <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
        <span className="text-slate-400">下载</span>
        <span className="text-slate-100 mono font-medium">{formatSpeed(currentSpeed.download)}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-slate-400">上传</span>
        <span className="text-slate-100 mono font-medium">{formatSpeed(currentSpeed.upload)}</span>
      </div>
      <div className="flex-1" />
      <span className="text-slate-500">
        {connectionType === 'wifi' ? '📶' : '🔌'} {connectionName}
      </span>
      <span className="text-slate-600">|</span>
      <span className="text-slate-500">场景: {sceneLabels[sceneMode]}</span>
      <span className="text-slate-600">|</span>
      <span className={`${scoreColor} mono font-medium`}>健康 {healthScore}分</span>
    </footer>
  );
}
