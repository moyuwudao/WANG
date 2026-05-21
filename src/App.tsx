import { useState, useEffect } from 'react';
import Sidebar from './components/layout/Sidebar';
import Statusbar from './components/layout/Statusbar';
import TitleBar from './components/layout/TitleBar';
import DashboardPage from './components/dashboard/DashboardPage';
import DiagnosisPage from './components/diagnosis/DiagnosisPanel';
import FixPage from './components/fix/FixPage';
import MonitorPage from './components/monitor/MonitorPage';
import SpeedTestPage from './components/speedtest/SpeedTestPage';
import DevicesPage from './components/devices/DevicesPage';
import { useNetworkStore, startSimulation, setSceneMode } from './mock/store';
import type { SceneMode } from './mock/types';

const PAGES: Record<string, React.ComponentType> = {
  dashboard: DashboardPage,
  diagnosis: DiagnosisPage,
  fix: FixPage,
  monitor: MonitorPage,
  speedtest: SpeedTestPage,
  devices: DevicesPage,
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const healthScore = useNetworkStore(s => s.healthScore.overall);
  const sceneMode = useNetworkStore(s => s.sceneMode);

  // 启动数据模拟
  useEffect(() => {
    startSimulation();
  }, []);

  const PageComponent = PAGES[activePage] || DashboardPage;

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 overflow-hidden">
      {/* 标题栏 */}
      <TitleBar />

      {/* 主体 */}
      <div className="flex flex-1 min-h-0">
        {/* 侧边栏 */}
        <Sidebar
          activePage={activePage}
          onPageChange={setActivePage}
          healthScore={healthScore}
          sceneMode={sceneMode}
          onSceneChange={setSceneMode}
        />

        {/* 内容区 */}
        <main className="flex-1 overflow-y-auto p-5">
          <PageComponent />
        </main>
      </div>

      {/* 状态栏 */}
      <Statusbar />
    </div>
  );
}
