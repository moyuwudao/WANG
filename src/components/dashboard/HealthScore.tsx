import { useNetworkStore } from '../../mock/store';
import { getScoreColor, getScoreLabel } from '../../mock/networkData';

export default function HealthScore() {
  const score = useNetworkStore(s => s.healthScore.overall);
  const color = getScoreColor(score);
  const label = getScoreLabel(score);

  // SVG 圆环参数
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-40">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
          {/* 背景环 */}
          <circle cx="64" cy="64" r={radius} fill="none" stroke="#1E293B" strokeWidth="10" />
          {/* 进度环 */}
          <circle
            cx="64" cy="64" r={radius} fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="animate-score-fill transition-all duration-1000"
            style={{ filter: `drop-shadow(0 0 8px ${color}40)` }}
          />
        </svg>
        {/* 中心数字 */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold mono" style={{ color }}>{score}</span>
          <span className="text-xs mt-1" style={{ color }}>{label}</span>
        </div>
      </div>
      {/* 光晕效果 */}
      <div
        className="absolute w-32 h-32 rounded-full animate-pulse-glow opacity-20 blur-xl"
        style={{ backgroundColor: color, top: '20%', left: '50%', transform: 'translateX(-50%)' }}
      />
    </div>
  );
}
