import { useState } from 'react';
import { useNetworkStore, startSpeedTest } from '../../mock/store';

export default function SpeedTestPage() {
  const speedTestResult = useNetworkStore(s => s.speedTestResult);
  const isSpeedTesting = useNetworkStore(s => s.isSpeedTesting);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'latency' | 'download' | 'upload' | 'done'>('idle');

  const handleStart = async () => {
    setPhase('latency');
    setProgress(0);

    // 模拟延迟测试
    await simulatePhase(1500, setProgress, () => setPhase('download'));
    // 模拟下载测试
    await simulatePhase(2500, setProgress, () => setPhase('upload'));
    // 模拟上传测试
    await simulatePhase(2000, setProgress, () => setPhase('done'));

    await startSpeedTest();
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900/60 rounded-xl p-8 border border-slate-800/50 text-center">
        {phase === 'idle' || phase === 'done' ? (
          <>
            {phase === 'done' && speedTestResult ? (
              <div className="space-y-6">
                <div className="text-xs text-slate-500">测速结果</div>
                <div className="grid grid-cols-2 gap-6 max-w-md mx-auto">
                  <div>
                    <div className="text-xs text-slate-500 mb-1">↓ 下载</div>
                    <div className="text-3xl font-bold mono text-emerald-400">{speedTestResult.download.toFixed(1)}</div>
                    <div className="text-xs text-slate-500">Mbps</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 mb-1">↑ 上传</div>
                    <div className="text-3xl font-bold mono text-blue-400">{speedTestResult.upload.toFixed(1)}</div>
                    <div className="text-xs text-slate-500">Mbps</div>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-6 text-sm">
                  <span className="text-slate-400">延迟 <span className="mono text-slate-200">{speedTestResult.latency.toFixed(0)}ms</span></span>
                  <span className="text-slate-400">抖动 <span className="mono text-slate-200">{speedTestResult.jitter.toFixed(1)}ms</span></span>
                </div>
              </div>
            ) : (
              <div>
                <div className="text-xs text-slate-500 mb-4">点击开始测速</div>
              </div>
            )}
            <button
              onClick={handleStart}
              className="mt-6 px-8 py-3 bg-emerald-500/20 text-emerald-400 rounded-xl hover:bg-emerald-500/30 transition-colors text-sm font-medium"
            >
              {phase === 'done' ? '重新测速' : '🚀 开始测速'}
            </button>
          </>
        ) : (
          <div className="space-y-4">
            <div className="relative w-32 h-32 mx-auto">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
                <circle cx="64" cy="64" r="54" fill="none" stroke="#1E293B" strokeWidth="8" />
                <circle
                  cx="64" cy="64" r="54" fill="none"
                  stroke={phase === 'download' ? '#10B981' : phase === 'upload' ? '#3B82F6' : '#F59E0B'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 54}
                  strokeDashoffset={2 * Math.PI * 54 * (1 - progress / 100)}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold mono text-slate-200">{Math.round(progress)}%</span>
              </div>
            </div>
            <div className="text-sm text-slate-400">
              {phase === 'latency' && '正在测试延迟...'}
              {phase === 'download' && '正在测试下载速度...'}
              {phase === 'upload' && '正在测试上传速度...'}
            </div>
          </div>
        )}
      </div>

      {/* 测速说明 */}
      <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/50">
        <h3 className="text-sm font-medium text-slate-300 mb-3">测速说明</h3>
        <div className="text-xs text-slate-500 space-y-1.5">
          <p>• 测速节点自动选择最近的CDN服务器</p>
          <p>• 测试结果可能因网络波动有所差异</p>
          <p>• 建议在无其他下载/上传任务时测速</p>
          <p>• 测速结果与健康评分关联分析</p>
        </div>
      </div>
    </div>
  );
}

function simulatePhase(duration: number, setProgress: (p: number) => void, onComplete: () => void): Promise<void> {
  return new Promise(resolve => {
    const steps = 20;
    const interval = duration / steps;
    let current = 0;
    const timer = setInterval(() => {
      current++;
      setProgress(Math.min(100, (current / steps) * 100));
      if (current >= steps) {
        clearInterval(timer);
        onComplete();
        resolve();
      }
    }, interval);
  });
}
