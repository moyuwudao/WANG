import type {
  HealthMetrics, HealthScore, SpeedData, AppTraffic,
  DiagnosisItem, FixSuggestion, FixHistoryItem,
  AlertRule, AlertLog, TracerouteHop, DnsCheckResult,
  LanDevice, AnomalyInjection
} from './types';

// ========== 健康评分算法 ==========

function scoreLatency(ms: number): number {
  if (ms < 20) return 100;
  if (ms < 50) return 90;
  if (ms < 100) return 70;
  if (ms < 200) return 40;
  return 10;
}

function scorePacketLoss(pct: number): number {
  if (pct === 0) return 100;
  if (pct < 1) return 90;
  if (pct < 3) return 70;
  if (pct < 5) return 40;
  return 10;
}

function scoreDns(ms: number): number {
  if (ms < 20) return 100;
  if (ms < 50) return 85;
  if (ms < 100) return 60;
  if (ms < 200) return 35;
  return 10;
}

function scoreWifi(signal: number, isWired: boolean): number {
  if (isWired) return 100;
  if (signal > -50) return 95;
  if (signal > -65) return 80;
  if (signal > -75) return 55;
  return 25;
}

function scoreStability(stdDev: number): number {
  if (stdDev < 5) return 100;
  if (stdDev < 15) return 85;
  if (stdDev < 30) return 60;
  if (stdDev < 60) return 35;
  return 10;
}

export function calculateHealthScore(m: HealthMetrics): HealthScore {
  const latency = scoreLatency(m.latency);
  const packetLoss = scorePacketLoss(m.packetLoss);
  const dns = scoreDns(m.dnsTime);
  const wifi = scoreWifi(m.wifiSignal, m.isWired);
  const stability = scoreStability(m.stability);
  const overall = Math.round(
    0.25 * latency + 0.25 * packetLoss + 0.20 * dns + 0.15 * wifi + 0.15 * stability
  );
  return { overall, latency, packetLoss, dns, wifi, stability };
}

// ========== 数据生成器 ==========

let anomalyState: AnomalyInjection = { type: 'latency_spike', active: false, startTime: 0, duration: 0 };

export function injectAnomaly(type: AnomalyInjection['type'], duration = 30000) {
  anomalyState = { type, active: true, startTime: Date.now(), duration };
  setTimeout(() => { anomalyState.active = false; }, duration);
}

function getAnomalyFactor(): { latencyMult: number; lossMult: number; dnsMult: number; wifiOffset: number } {
  if (!anomalyState.active) return { latencyMult: 1, lossMult: 1, dnsMult: 1, wifiOffset: 0 };

  const elapsed = Date.now() - anomalyState.startTime;
  const progress = Math.min(elapsed / anomalyState.duration, 1);
  const intensity = Math.sin(progress * Math.PI); // 钟形曲线

  switch (anomalyState.type) {
    case 'latency_spike':
      return { latencyMult: 1 + 8 * intensity, lossMult: 1, dnsMult: 1, wifiOffset: 0 };
    case 'dns_slow':
      return { latencyMult: 1, lossMult: 1, dnsMult: 1 + 12 * intensity, wifiOffset: 0 };
    case 'packet_loss':
      return { latencyMult: 1.5, lossMult: 1 + 6 * intensity, dnsMult: 1, wifiOffset: 0 };
    case 'wifi_weak':
      return { latencyMult: 1 + 2 * intensity, lossMult: 1, dnsMult: 1, wifiOffset: -20 * intensity };
    case 'disconnect':
      return { latencyMult: 20, lossMult: 15, dnsMult: 5, wifiOffset: -30 * intensity };
    default:
      return { latencyMult: 1, lossMult: 1, dnsMult: 1, wifiOffset: 0 };
  }
}

export function generateMetrics(): HealthMetrics {
  const f = getAnomalyFactor();
  const t = Date.now() / 1000;
  return {
    latency: Math.max(1, (18 + 8 * Math.sin(t / 30) + Math.random() * 5) * f.latencyMult),
    packetLoss: Math.max(0, (Math.random() * 0.3) * f.lossMult),
    dnsTime: Math.max(1, (35 + 15 * Math.sin(t / 45) + Math.random() * 10) * f.dnsMult),
    wifiSignal: -52 + f.wifiOffset + (Math.random() * 4 - 2),
    isWired: false,
    stability: Math.max(0.5, 4 + 3 * Math.sin(t / 60) + Math.random() * 2) * (f.latencyMult > 2 ? f.latencyMult * 0.5 : 1),
  };
}

export function generateSpeed(prev?: SpeedData): SpeedData {
  const t = Date.now();
  const f = getAnomalyFactor();
  const baseDown = 85_000_000; // 85 Mbps
  const baseUp = 12_000_000;   // 12 Mbps
  const noise = () => (Math.random() - 0.5) * 0.1;
  const slowFactor = f.latencyMult > 2 ? 1 / f.latencyMult : 1;

  return {
    timestamp: t,
    download: Math.max(0, baseDown * (0.9 + 0.1 * Math.sin(t / 10000) + noise()) * slowFactor),
    upload: Math.max(0, baseUp * (0.85 + 0.15 * Math.sin(t / 8000) + noise()) * slowFactor),
  };
}

const APP_COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];

export function generateAppTraffic(): AppTraffic[] {
  const apps = [
    { name: 'Chrome', icon: '🌐', baseDown: 42_000_000, baseUp: 3_000_000 },
    { name: 'Steam', icon: '🎮', baseDown: 28_000_000, baseUp: 1_000_000 },
    { name: 'WeChat', icon: '💬', baseDown: 5_000_000, baseUp: 4_000_000 },
    { name: 'Windows Update', icon: '🔄', baseDown: 8_000_000, baseUp: 500_000 },
    { name: 'Spotify', icon: '🎵', baseDown: 2_000_000, baseUp: 100_000 },
    { name: 'OneDrive', icon: '☁️', baseDown: 3_000_000, baseUp: 5_000_000 },
    { name: 'System', icon: '⚙️', baseDown: 1_000_000, baseUp: 800_000 },
  ];

  const f = getAnomalyFactor();
  const slowFactor = f.latencyMult > 2 ? 1 / f.latencyMult : 1;

  return apps.map((app, i) => ({
    name: app.name,
    icon: app.icon,
    download: Math.max(0, app.baseDown * (0.7 + Math.random() * 0.6) * slowFactor),
    upload: Math.max(0, app.baseUp * (0.7 + Math.random() * 0.6) * slowFactor),
    color: APP_COLORS[i % APP_COLORS.length],
  }));
}

// ========== 诊断数据 ==========

export function generateDiagnoses(metrics: HealthMetrics): DiagnosisItem[] {
  const items: DiagnosisItem[] = [];

  // 延迟
  if (metrics.latency > 200) {
    items.push({ id: 'd-latency', type: 'latency', severity: 'red', title: '延迟过高', description: `当前延迟 ${metrics.latency.toFixed(0)}ms，严重影响网络体验`, value: `${metrics.latency.toFixed(0)}ms`, suggestion: '检查后台下载或VPN连接' });
  } else if (metrics.latency > 100) {
    items.push({ id: 'd-latency', type: 'latency', severity: 'orange', title: '延迟偏高', description: `当前延迟 ${metrics.latency.toFixed(0)}ms，可能影响实时应用`, value: `${metrics.latency.toFixed(0)}ms`, suggestion: '关闭占用带宽的后台程序' });
  } else if (metrics.latency > 50) {
    items.push({ id: 'd-latency', type: 'latency', severity: 'yellow', title: '延迟略高', description: `当前延迟 ${metrics.latency.toFixed(0)}ms，轻度影响体验`, value: `${metrics.latency.toFixed(0)}ms` });
  } else {
    items.push({ id: 'd-latency', type: 'latency', severity: 'green', title: '延迟正常', description: `当前延迟 ${metrics.latency.toFixed(0)}ms`, value: `${metrics.latency.toFixed(0)}ms` });
  }

  // 丢包
  if (metrics.packetLoss > 5) {
    items.push({ id: 'd-loss', type: 'packet_loss', severity: 'red', title: '丢包严重', description: `丢包率 ${metrics.packetLoss.toFixed(1)}%，网络连接不稳定`, value: `${metrics.packetLoss.toFixed(1)}%`, suggestion: '检查Wi-Fi信号或联系ISP' });
  } else if (metrics.packetLoss > 1) {
    items.push({ id: 'd-loss', type: 'packet_loss', severity: 'yellow', title: '存在丢包', description: `丢包率 ${metrics.packetLoss.toFixed(1)}%，可能导致卡顿`, value: `${metrics.packetLoss.toFixed(1)}%`, suggestion: '尝试切换DNS或检查网络线缆' });
  } else {
    items.push({ id: 'd-loss', type: 'packet_loss', severity: 'green', title: '无丢包', description: '丢包率 0%，连接稳定', value: '0%' });
  }

  // DNS
  if (metrics.dnsTime > 200) {
    items.push({ id: 'd-dns', type: 'dns', severity: 'red', title: 'DNS响应极慢', description: `DNS解析耗时 ${metrics.dnsTime.toFixed(0)}ms，网页打开缓慢`, value: `${metrics.dnsTime.toFixed(0)}ms`, suggestion: '建议切换到 114.114.114.114 或 223.5.5.5' });
  } else if (metrics.dnsTime > 100) {
    items.push({ id: 'd-dns', type: 'dns', severity: 'yellow', title: 'DNS响应偏慢', description: `DNS解析耗时 ${metrics.dnsTime.toFixed(0)}ms，可优化`, value: `${metrics.dnsTime.toFixed(0)}ms`, suggestion: '切换DNS可提速30%以上' });
  } else {
    items.push({ id: 'd-dns', type: 'dns', severity: 'green', title: 'DNS响应正常', description: `DNS解析耗时 ${metrics.dnsTime.toFixed(0)}ms`, value: `${metrics.dnsTime.toFixed(0)}ms` });
  }

  // WiFi
  if (!metrics.isWired) {
    if (metrics.wifiSignal < -75) {
      items.push({ id: 'd-wifi', type: 'wifi', severity: 'red', title: 'Wi-Fi信号极弱', description: `信号强度 ${metrics.wifiSignal.toFixed(0)}dBm`, value: `${metrics.wifiSignal.toFixed(0)}dBm`, suggestion: '靠近路由器或切换5GHz频段' });
    } else if (metrics.wifiSignal < -65) {
      items.push({ id: 'd-wifi', type: 'wifi', severity: 'yellow', title: 'Wi-Fi信号一般', description: `信号强度 ${metrics.wifiSignal.toFixed(0)}dBm，可能影响速度`, value: `${metrics.wifiSignal.toFixed(0)}dBm`, suggestion: '建议靠近路由器或切换5GHz' });
    } else {
      items.push({ id: 'd-wifi', type: 'wifi', severity: 'green', title: 'Wi-Fi信号良好', description: `信号强度 ${metrics.wifiSignal.toFixed(0)}dBm`, value: `${metrics.wifiSignal.toFixed(0)}dBm` });
    }
  } else {
    items.push({ id: 'd-wifi', type: 'wifi', severity: 'green', title: '有线连接', description: '使用以太网连接，信号稳定', value: '有线' });
  }

  // 网关
  items.push({ id: 'd-gateway', type: 'gateway', severity: 'green', title: '网关可达', description: '默认网关响应正常', value: `${(2 + Math.random() * 3).toFixed(1)}ms` });

  // 稳定性
  if (metrics.stability > 30) {
    items.push({ id: 'd-stability', type: 'latency', severity: 'orange', title: '网络波动较大', description: `延迟波动标准差 ${metrics.stability.toFixed(1)}ms`, value: `±${metrics.stability.toFixed(1)}ms`, suggestion: '检查是否有后台程序占用带宽' });
  } else {
    items.push({ id: 'd-stability', type: 'latency', severity: 'green', title: '网络稳定', description: '延迟波动在正常范围', value: `±${metrics.stability.toFixed(1)}ms` });
  }

  return items;
}

// ========== 修复建议 ==========

export function generateFixSuggestions(diagnoses: DiagnosisItem[]): FixSuggestion[] {
  const fixes: FixSuggestion[] = [];

  for (const d of diagnoses) {
    if (d.severity === 'green') continue;

    switch (d.type) {
      case 'dns':
        fixes.push({
          id: `fix-${d.id}-dns`,
          diagnosisId: d.id,
          severity: d.severity === 'red' ? 'red' : 'yellow',
          title: d.severity === 'red' ? '切换DNS服务器并清除缓存' : '切换到更快的DNS',
          description: d.severity === 'red'
            ? '当前DNS服务器无法正常解析域名，建议立即切换到 114.114.114.114 并清除DNS缓存'
            : `当前DNS响应${d.value}，切换到 114.114.114.114 或 223.5.5.5 可显著提升解析速度`,
          fixType: 'one_click',
          riskLevel: 'low',
          isApplied: false,
          isReversible: true,
        });
        break;
      case 'wifi':
        fixes.push({
          id: `fix-${d.id}-wifi`,
          diagnosisId: d.id,
          severity: 'yellow',
          title: '优化Wi-Fi连接',
          description: '建议靠近路由器、切换5GHz频段或更换Wi-Fi信道',
          fixType: 'guided',
          riskLevel: 'low',
          isApplied: false,
          isReversible: true,
        });
        break;
      case 'packet_loss':
        fixes.push({
          id: `fix-${d.id}-loss`,
          diagnosisId: d.id,
          severity: d.severity === 'red' ? 'red' : 'yellow',
          title: d.severity === 'red' ? '重置网络适配器' : '检查网络连接',
          description: d.severity === 'red'
            ? '丢包严重，建议重置网络适配器并清除DNS缓存'
            : '轻度丢包，建议检查Wi-Fi信号或尝试切换DNS',
          fixType: d.severity === 'red' ? 'one_click' : 'guided',
          riskLevel: d.severity === 'red' ? 'medium' : 'low',
          isApplied: false,
          isReversible: true,
        });
        break;
      case 'latency':
        fixes.push({
          id: `fix-${d.id}-latency`,
          diagnosisId: d.id,
          severity: d.severity === 'red' ? 'red' : 'yellow',
          title: d.severity === 'red' ? '网络重置' : '检查后台程序',
          description: d.severity === 'red'
            ? '延迟过高，建议重置网络适配器并检查VPN/代理设置'
            : '延迟偏高，可能是后台下载或更新占用带宽',
          fixType: d.severity === 'red' ? 'one_click' : 'guided',
          riskLevel: d.severity === 'red' ? 'medium' : 'low',
          isApplied: false,
          isReversible: true,
        });
        break;
    }
  }

  return fixes;
}

// ========== 路径分析 ==========

export function generateTraceroute(): TracerouteHop[] {
  const anomaly = anomalyState.active && anomalyState.type === 'latency_spike';
  return [
    { hop: 1, ip: '192.168.1.1', hostname: 'MyRouter', avgLatency: 2 + Math.random(), loss: 0, status: 'green' },
    { hop: 2, ip: '10.0.0.1', hostname: 'ISP网关', avgLatency: 8 + Math.random() * 3, loss: 0, status: 'green' },
    { hop: 3, ip: '120.36.174.1', hostname: 'bj.bjtelecom.cn', avgLatency: anomaly ? 45 + Math.random() * 20 : 12 + Math.random() * 5, loss: anomaly ? 2 : 0, status: anomaly ? 'yellow' : 'green' },
    { hop: 4, ip: '219.158.8.82', hostname: 'core.bjtelecom.cn', avgLatency: anomaly ? 80 + Math.random() * 30 : 18 + Math.random() * 5, loss: anomaly ? 5 : 0, status: anomaly ? 'red' : 'green' },
    { hop: 5, ip: '202.97.94.150', hostname: 'chinanet.cn', avgLatency: anomaly ? 60 + Math.random() * 15 : 25 + Math.random() * 5, loss: anomaly ? 3 : 0, status: anomaly ? 'yellow' : 'green' },
    { hop: 6, ip: '103.224.182.2', hostname: 'baidu.com', avgLatency: anomaly ? 90 + Math.random() * 20 : 32 + Math.random() * 5, loss: anomaly ? 4 : 0, status: anomaly ? 'yellow' : 'green' },
  ];
}

// ========== DNS检查 ==========

export function generateDnsCheck(): DnsCheckResult[] {
  const f = getAnomalyFactor();
  return [
    { server: '当前DNS (路由器)', ip: '192.168.1.1', responseTime: Math.max(1, (35 + Math.random() * 20) * f.dnsMult), status: 'normal' },
    { server: '114 DNS', ip: '114.114.114.114', responseTime: Math.max(1, 18 + Math.random() * 10), status: 'fast' },
    { server: '阿里DNS', ip: '223.5.5.5', responseTime: Math.max(1, 22 + Math.random() * 12), status: 'fast' },
    { server: 'Cloudflare', ip: '1.1.1.1', responseTime: Math.max(1, 130 + Math.random() * 30), status: 'slow' },
  ];
}

// ========== 告警规则 ==========

export const defaultAlertRules: AlertRule[] = [
  { id: 'ar-1', name: '延迟超过100ms', enabled: true, metric: 'latency', operator: '>', threshold: 100, duration: 30 },
  { id: 'ar-2', name: '丢包率超过2%', enabled: true, metric: 'packet_loss', operator: '>', threshold: 2, duration: 10 },
  { id: 'ar-3', name: '下载速率低于10Mbps', enabled: false, metric: 'download_speed', operator: '<', threshold: 10, duration: 60 },
  { id: 'ar-4', name: 'Wi-Fi信号弱于-65dBm', enabled: true, metric: 'wifi_signal', operator: '<', threshold: -65, duration: 30 },
  { id: 'ar-5', name: 'DNS解析超过500ms', enabled: true, metric: 'dns_time', operator: '>', threshold: 500, duration: 15 },
];

// ========== 局域网设备 ==========

export function generateLanDevices(): LanDevice[] {
  return [
    { ip: '192.168.1.1', mac: '00:1A:2B:3C:4D:5E', hostname: 'MyRouter', vendor: 'TP-Link', isOnline: true, deviceType: 'router' },
    { ip: '192.168.1.100', mac: 'AA:BB:CC:DD:EE:01', hostname: 'Mayn-PC', vendor: 'Dell', isOnline: true, deviceType: 'computer' },
    { ip: '192.168.1.101', mac: 'AA:BB:CC:DD:EE:02', hostname: 'Mayn-MacBook', vendor: 'Apple', isOnline: true, deviceType: 'computer' },
    { ip: '192.168.1.105', mac: 'AA:BB:CC:DD:EE:03', hostname: 'iPhone-Mayn', vendor: 'Apple', isOnline: true, deviceType: 'phone' },
    { ip: '192.168.1.110', mac: 'AA:BB:CC:DD:EE:04', hostname: 'iPad-Pro', vendor: 'Apple', isOnline: false, deviceType: 'phone' },
    { ip: '192.168.1.120', mac: 'AA:BB:CC:DD:EE:05', hostname: 'Smart-TV', vendor: 'Samsung', isOnline: true, deviceType: 'iot' },
    { ip: '192.168.1.130', mac: 'AA:BB:CC:DD:EE:06', hostname: 'Echo-Show', vendor: 'Amazon', isOnline: true, deviceType: 'iot' },
    { ip: '192.168.1.199', mac: 'FF:FF:FF:00:00:01', hostname: 'Unknown', vendor: 'Unknown', isOnline: true, deviceType: 'unknown' },
  ];
}

// ========== 格式化工具 ==========

export function formatSpeed(bps: number): string {
  if (bps >= 1_000_000_000) return `${(bps / 1_000_000_000).toFixed(1)} Gbps`;
  if (bps >= 1_000_000) return `${(bps / 1_000_000).toFixed(1)} Mbps`;
  if (bps >= 1_000) return `${(bps / 1_000).toFixed(1)} Kbps`;
  return `${bps.toFixed(0)} bps`;
}

export function formatSpeedShort(bps: number): string {
  if (bps >= 1_000_000_000) return `${(bps / 1_000_000_000).toFixed(1)}G`;
  if (bps >= 1_000_000) return `${(bps / 1_000_000).toFixed(1)}M`;
  if (bps >= 1_000) return `${(bps / 1_000).toFixed(1)}K`;
  return `${bps.toFixed(0)}`;
}

export function getScoreColor(score: number): string {
  if (score >= 90) return '#10B981';
  if (score >= 70) return '#F59E0B';
  if (score >= 50) return '#F97316';
  return '#EF4444';
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return '健康';
  if (score >= 70) return '轻微异常';
  if (score >= 50) return '存在问题';
  return '严重故障';
}

export function getSeverityColor(s: string): string {
  switch (s) {
    case 'green': return '#10B981';
    case 'yellow': return '#F59E0B';
    case 'orange': return '#F97316';
    case 'red': return '#EF4444';
    default: return '#94A3B8';
  }
}

export function getSeverityLabel(s: string): string {
  switch (s) {
    case 'green': return '正常';
    case 'yellow': return '注意';
    case 'orange': return '警告';
    case 'red': return '严重';
    default: return '未知';
  }
}
