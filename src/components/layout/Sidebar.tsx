import React from 'react';
import {
  Activity, Stethoscope, Wrench, BarChart3, Gauge,
  Wifi, Monitor, Cpu, HardDrive
} from 'lucide-react';
import type { SceneMode } from '../../mock/types';

const NAV_ITEMS = [
  { id: 'dashboard', label: '仪表盘', icon: Activity },
  { id: 'diagnosis', label: '诊断', icon: Stethoscope },
  { id: 'fix', label: '修复', icon: Wrench },
  { id: 'monitor', label: '监控', icon: BarChart3 },
  { id: 'speedtest', label: '测速', icon: Gauge },
  { id: 'devices', label: '设备', icon: Wifi },
];

const SCENES: { id: SceneMode; label: string; icon: React.ElementType }[] = [
  { id: 'auto', label: '自动', icon: Cpu },
  { id: 'gaming', label: '游戏', icon: Monitor },
  { id: 'video', label: '视频', icon: HardDrive },
  { id: 'download', label: '下载', icon: HardDrive },
  { id: 'office', label: '办公', icon: Cpu },
];

interface SidebarProps {
  activePage: string;
  onPageChange: (page: string) => void;
  healthScore: number;
  sceneMode: SceneMode;
  onSceneChange: (mode: SceneMode) => void;
}

export default function Sidebar({ activePage, onPageChange, healthScore, sceneMode, onSceneChange }: SidebarProps) {
  const scoreColor = healthScore >= 90 ? 'text-emerald-400' : healthScore >= 70 ? 'text-amber-400' : healthScore >= 50 ? 'text-orange-400' : 'text-red-400';

  return (
    <aside className="w-56 bg-slate-900/80 border-r border-slate-800 flex flex-col h-full shrink-0">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center text-slate-900 font-bold text-sm">NP</div>
          <div>
            <h1 className="text-sm font-bold text-slate-100">NetPulse</h1>
            <p className="text-[10px] text-slate-500">网脉 · 网络健康监控</p>
          </div>
        </div>
      </div>

      {/* 导航 */}
      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {NAV_ITEMS.map(item => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* 场景模式 */}
      <div className="px-3 py-3 border-t border-slate-800">
        <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-2 px-1">场景模式</p>
        <div className="grid grid-cols-3 gap-1">
          {SCENES.slice(0, 3).map(s => (
            <button
              key={s.id}
              onClick={() => onSceneChange(s.id)}
              className={`px-1.5 py-1.5 rounded text-[11px] transition-all ${
                sceneMode === s.id
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* 健康评分 */}
      <div className="px-4 py-4 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">健康评分</span>
          <span className={`text-2xl font-bold mono ${scoreColor}`}>{healthScore}</span>
        </div>
        <div className="mt-2 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${healthScore}%`,
              backgroundColor: healthScore >= 90 ? '#10B981' : healthScore >= 70 ? '#F59E0B' : healthScore >= 50 ? '#F97316' : '#EF4444',
            }}
          />
        </div>
      </div>
    </aside>
  );
}
