// 网络健康评分维度
export interface HealthMetrics {
  latency: number;      // ms
  packetLoss: number;   // %
  dnsTime: number;      // ms
  wifiSignal: number;   // dBm (负值), 有线=0
  isWired: boolean;
  stability: number;    // 延迟标准差 ms
}

export interface HealthScore {
  overall: number;
  latency: number;
  packetLoss: number;
  dns: number;
  wifi: number;
  stability: number;
}

export interface SpeedData {
  timestamp: number;
  download: number; // bps
  upload: number;   // bps
}

export interface AppTraffic {
  name: string;
  icon: string;
  download: number;
  upload: number;
  color: string;
}

export interface DiagnosisItem {
  id: string;
  type: 'latency' | 'packet_loss' | 'dns' | 'wifi' | 'gateway' | 'bandwidth' | 'mtu' | 'dns_hijack' | 'adapter';
  severity: 'green' | 'yellow' | 'orange' | 'red';
  title: string;
  description: string;
  value: string;
  suggestion?: string;
}

export interface FixSuggestion {
  id: string;
  diagnosisId: string;
  severity: 'green' | 'yellow' | 'red';
  title: string;
  description: string;
  fixType: 'one_click' | 'guided' | 'manual';
  riskLevel: 'low' | 'medium' | 'high';
  isApplied: boolean;
  isReversible: boolean;
}

export interface FixHistoryItem {
  id: string;
  fixTitle: string;
  appliedAt: string;
  healthBefore: number;
  healthAfter: number;
  result: 'success' | 'failed' | 'partial';
}

export interface AlertRule {
  id: string;
  name: string;
  enabled: boolean;
  metric: string;
  operator: string;
  threshold: number;
  duration: number;
}

export interface AlertLog {
  id: string;
  ruleName: string;
  timestamp: string;
  metric: string;
  value: number;
  threshold: number;
  isRead: boolean;
}

export interface TracerouteHop {
  hop: number;
  ip: string;
  hostname: string;
  avgLatency: number;
  loss: number;
  status: 'green' | 'yellow' | 'red';
}

export interface DnsCheckResult {
  server: string;
  ip: string;
  responseTime: number;
  status: 'fast' | 'normal' | 'slow' | 'timeout';
}

export interface SpeedTestResult {
  download: number;
  upload: number;
  latency: number;
  jitter: number;
}

export interface LanDevice {
  ip: string;
  mac: string;
  hostname: string;
  vendor: string;
  isOnline: boolean;
  deviceType: 'router' | 'computer' | 'phone' | 'iot' | 'unknown';
}

export type SceneMode = 'auto' | 'gaming' | 'video' | 'download' | 'office';

export interface NetworkState {
  healthScore: HealthScore;
  metrics: HealthMetrics;
  currentSpeed: SpeedData;
  speedHistory: SpeedData[];
  appTraffic: AppTraffic[];
  diagnoses: DiagnosisItem[];
  fixSuggestions: FixSuggestion[];
  fixHistory: FixHistoryItem[];
  alertRules: AlertRule[];
  alertLogs: AlertLog[];
  tracerouteHops: TracerouteHop[];
  dnsCheckResults: DnsCheckResult[];
  speedTestResult: SpeedTestResult | null;
  lanDevices: LanDevice[];
  sceneMode: SceneMode;
  connectionName: string;
  connectionType: 'wifi' | 'ethernet' | 'vpn';
  isMonitoring: boolean;
  isDiagnosing: boolean;
  isSpeedTesting: boolean;
}

// 异常注入控制
export interface AnomalyInjection {
  type: 'latency_spike' | 'dns_slow' | 'packet_loss' | 'wifi_weak' | 'disconnect';
  active: boolean;
  startTime: number;
  duration: number; // ms
}
