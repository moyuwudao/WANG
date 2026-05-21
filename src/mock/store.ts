import { create } from 'zustand';
import type { NetworkState, SceneMode, SpeedData, FixSuggestion, FixHistoryItem } from '../mock/types';
import {
  generateMetrics, generateSpeed, generateAppTraffic,
  calculateHealthScore, generateDiagnoses, generateFixSuggestions,
  generateTraceroute, generateDnsCheck, defaultAlertRules,
  generateLanDevices, formatSpeed, formatSpeedShort, injectAnomaly
} from './networkData';

// Re-export utility functions
export { formatSpeed, formatSpeedShort, injectAnomaly };

export const useNetworkStore = create<NetworkState>(() => {
  const initialMetrics = generateMetrics();
  const initialSpeed = generateSpeed();
  return {
    healthScore: calculateHealthScore(initialMetrics),
    metrics: initialMetrics,
    currentSpeed: initialSpeed,
    speedHistory: Array.from({ length: 60 }, (_, i) => {
      const s = generateSpeed();
      s.timestamp = Date.now() - (59 - i) * 1000;
      return s;
    }),
    appTraffic: generateAppTraffic(),
    diagnoses: generateDiagnoses(initialMetrics),
    fixSuggestions: [],
    fixHistory: [
      { id: 'fh-1', fixTitle: '切换DNS到114.114.114.114', appliedAt: '今天 09:32', healthBefore: 72, healthAfter: 91, result: 'success' },
      { id: 'fh-2', fixTitle: '清除DNS缓存', appliedAt: '昨天 14:18', healthBefore: 65, healthAfter: 78, result: 'success' },
      { id: 'fh-3', fixTitle: '重连Wi-Fi', appliedAt: '3天前 22:05', healthBefore: 45, healthAfter: 82, result: 'partial' },
    ],
    alertRules: defaultAlertRules,
    alertLogs: [
      { id: 'al-1', ruleName: '延迟超过100ms', timestamp: '今天 10:15', metric: '延迟', value: 156, threshold: 100, isRead: false },
      { id: 'al-2', ruleName: 'Wi-Fi信号弱于-65dBm', timestamp: '今天 08:42', metric: 'Wi-Fi信号', value: -72, threshold: -65, isRead: true },
    ],
    tracerouteHops: generateTraceroute(),
    dnsCheckResults: generateDnsCheck(),
    speedTestResult: null,
    lanDevices: generateLanDevices(),
    sceneMode: 'auto',
    connectionName: 'MyHome-5G',
    connectionType: 'wifi',
    isMonitoring: true,
    isDiagnosing: false,
    isSpeedTesting: false,
  };
});

// 每秒更新实时数据
export function startSimulation() {
  setInterval(() => {
    const state = useNetworkStore.getState();
    const metrics = generateMetrics();
    const healthScore = calculateHealthScore(metrics);
    const speed = generateSpeed(state.currentSpeed);
    const newHistory = [...state.speedHistory.slice(-59), speed];
    const appTraffic = generateAppTraffic();
    const diagnoses = generateDiagnoses(metrics);
    const fixSuggestions = generateFixSuggestions(diagnoses);
    const dnsCheckResults = generateDnsCheck();

    useNetworkStore.setState({
      metrics,
      healthScore,
      currentSpeed: speed,
      speedHistory: newHistory,
      appTraffic,
      diagnoses,
      fixSuggestions,
      dnsCheckResults,
    });
  }, 1000);
}

// 场景模式切换
export function setSceneMode(mode: SceneMode) {
  useNetworkStore.setState({ sceneMode: mode });
}

// 一键修复
export function applyFix(fixId: string) {
  const state = useNetworkStore.getState();
  const fix = state.fixSuggestions.find(f => f.id === fixId);
  if (!fix) return;

  const healthBefore = state.healthScore.overall;

  // 标记修复已应用
  const updatedFixes = state.fixSuggestions.map(f =>
    f.id === fixId ? { ...f, isApplied: true } : f
  );

  const historyItem: FixHistoryItem = {
    id: `fh-${Date.now()}`,
    fixTitle: fix.title,
    appliedAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    healthBefore,
    healthAfter: Math.min(100, healthBefore + 15 + Math.floor(Math.random() * 10)),
    result: 'success',
  };

  useNetworkStore.setState({
    fixSuggestions: updatedFixes,
    fixHistory: [historyItem, ...state.fixHistory],
  });
}

// 测速
export function startSpeedTest(): Promise<void> {
  useNetworkStore.setState({ isSpeedTesting: true, speedTestResult: null });

  return new Promise((resolve) => {
    setTimeout(() => {
      useNetworkStore.setState({
        isSpeedTesting: false,
        speedTestResult: {
          download: 85.3 + Math.random() * 20 - 10,
          upload: 12.7 + Math.random() * 5 - 2.5,
          latency: 18 + Math.random() * 8,
          jitter: 3 + Math.random() * 4,
        },
      });
      resolve();
    }, 4000);
  });
}
