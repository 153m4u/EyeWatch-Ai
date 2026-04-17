import { useState, useEffect } from 'react';
import { Shield, History, Camera, Bell, UserSearch, LayoutDashboard, ShieldCheck, Clock, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ImageScanner from './components/ImageScanner';
import AnalysisResult from './components/AnalysisResult';
import { CCTVNotification, CameraSource } from './types';
import SourceConfig from './components/SourceConfig';

const INITIAL_SOURCES: CameraSource[] = [
  { id: 'cam-01', name: 'Front Entrance' },
  { id: 'cam-02', name: 'Parking Lot A' },
  { id: 'cam-03', name: 'Main Corridor' },
  { id: 'cam-04', name: 'Back Door' },
];

const INITIAL_CONFIG: Record<string, string> = {
  scanner: 'cam-01',
  accuracy: 'cam-01',
  alarms: 'cam-01',
  logs: 'cam-01',
  results: 'cam-01',
  controls: 'cam-01',
};

export default function App() {
  const [notifications, setNotifications] = useState<CCTVNotification[]>([]);
  const [activeNotification, setActiveNotification] = useState<CCTVNotification | null>(null);
  const [sources, setSources] = useState<CameraSource[]>(() => {
    const saved = localStorage.getItem('eye-watch-sources');
    return saved ? JSON.parse(saved) : INITIAL_SOURCES;
  });
  const [cardConfigs, setCardConfigs] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('eye-watch-card-configs');
    return saved ? JSON.parse(saved) : INITIAL_CONFIG;
  });

  useEffect(() => {
    localStorage.setItem('eye-watch-sources', JSON.stringify(sources));
  }, [sources]);

  useEffect(() => {
    localStorage.setItem('eye-watch-card-configs', JSON.stringify(cardConfigs));
  }, [cardConfigs]);

  const handleScanComplete = (notification: CCTVNotification) => {
    setNotifications(prev => [notification, ...prev]);
    setActiveNotification(notification);
  };

  const updateCardSource = (cardId: string, sourceId: string) => {
    setCardConfigs(prev => ({ ...prev, [cardId]: sourceId }));
  };

  const currentScannerSource = sources.find(s => s.id === cardConfigs.scanner);

  const humanDetections = notifications.filter(n => n.result?.isHumanDetected).length;
  const filteredAlarms = notifications.filter(n => !n.result?.isHumanDetected).length;
  const reliability = notifications.length > 0 ? (filteredAlarms / notifications.length * 100).toFixed(1) : "100";

  return (
    <div className="min-h-screen bg-bento-bg text-bento-text-main p-6 sm:p-8">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-bento-accent-soft border border-bento-accent/30 rounded-xl flex items-center justify-center">
            <Shield className="text-bento-accent w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight uppercase">
              GUARDIAN<span className="text-bento-accent">SCAN</span> AI
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="inline-block w-2 h-2 bg-bento-accent rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-bento-accent uppercase tracking-widest border border-bento-accent/30 bg-bento-accent-soft px-2 py-0.5 rounded-full">
                Real-time Active
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <div className="text-xs font-mono text-bento-text-dim flex items-center gap-2">
            <Clock size={12} />
            {new Date().toISOString().split('T')[0]} | {new Date().toLocaleTimeString()} WIB
          </div>
          <div className="text-[10px] font-mono text-bento-accent/60 uppercase">System Latency: 12ms</div>
        </div>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-[1400px] mx-auto">
        {/* Main Scanner View - Spans 2 cols, 2 rows */}
        <div className="bento-card lg:col-span-2 lg:row-span-2 p-0 min-h-[400px] bg-black shadow-inner border-bento-accent/10 relative">
          <SourceConfig currentSourceId={cardConfigs.scanner} availableSources={sources} onSelect={(id) => updateCardSource('scanner', id)} onUpdateSources={setSources} />
          <ImageScanner onScanComplete={handleScanComplete} />
        </div>

        {/* Metric 1: Accuracy */}
        <div className="bento-card">
          <SourceConfig currentSourceId={cardConfigs.accuracy} availableSources={sources} onSelect={(id) => updateCardSource('accuracy', id)} onUpdateSources={setSources} />
          <h2 className="text-bento-text-dim text-[11px] font-bold uppercase tracking-widest mb-4">Akurasi Deteksi</h2>
          <div className="mt-auto">
            <div className="text-4xl font-extrabold text-white leading-none">99.8%</div>
            <div className="text-[11px] text-bento-text-dim mt-2">Neural Engine v4.2 Verification</div>
          </div>
        </div>

        {/* Metric 2: False Alarm Rate */}
        <div className="bento-card">
          <SourceConfig currentSourceId={cardConfigs.alarms} availableSources={sources} onSelect={(id) => updateCardSource('alarms', id)} onUpdateSources={setSources} />
          <h2 className="text-bento-text-dim text-[11px] font-bold uppercase tracking-widest mb-4">Alarm Rate</h2>
          <div className="mt-auto">
            <div className="text-4xl font-extrabold text-bento-danger leading-none">{notifications.length > 0 ? (100 - parseFloat(reliability)).toFixed(2) : "0.02"}%</div>
            <div className="text-[11px] text-bento-text-dim mt-2">Shadow/Object Suppression Active</div>
          </div>
        </div>

        {/* Activity Log - Spans 1 col, 2 rows */}
        <div className="bento-card lg:row-span-2">
          <SourceConfig currentSourceId={cardConfigs.logs} availableSources={sources} onSelect={(id) => updateCardSource('logs', id)} onUpdateSources={setSources} />
          <h2 className="text-bento-text-dim text-[11px] font-bold uppercase tracking-widest mb-4 flex items-center justify-between">
            Log Aktivitas Terbaru
            <History size={14} className="opacity-40" />
          </h2>
          <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="text-center py-12 text-bento-text-dim text-xs opacity-50">Log empty. Awaiting feed...</div>
            ) : (
              notifications.map((n) => (
                <div 
                  key={n.id} 
                  className="flex justify-between items-center py-3 border-b border-bento-border last:border-0 hover:bg-white/[0.02] transition-colors cursor-pointer group"
                  onClick={() => setActiveNotification(n)}
                >
                  <div>
                    <div className="text-xs font-medium text-bento-text-main group-hover:text-bento-accent transition-colors">
                      {n.result?.isHumanDetected ? 'Manusia Terdeteksi' : 'Bukan Manusia'}
                    </div>
                    <div className="text-[10px] font-mono text-bento-text-dim mt-0.5">{n.timestamp.toLocaleTimeString()}</div>
                  </div>
                  <div className={`text-[10px] font-bold ${n.result?.isHumanDetected ? 'text-bento-danger' : 'text-bento-accent'}`}>
                    {n.result?.isHumanDetected ? 'ALERT' : 'STABLE'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Latest Result View - Spans 2 cols */}
        <div className="lg:col-span-2 min-h-[300px] relative">
          <SourceConfig currentSourceId={cardConfigs.results} availableSources={sources} onSelect={(id) => updateCardSource('results', id)} onUpdateSources={setSources} />
          <AnimatePresence mode="wait">
            {activeNotification ? (
              <div className="h-full">
                <AnalysisResult notification={activeNotification} />
              </div>
            ) : (
              <div className="bento-card h-full justify-center items-center text-center opacity-40">
                <ShieldAlert className="w-12 h-12 mb-4 text-bento-text-dim" />
                <p className="text-sm font-medium">Capture a snapshot to view detailed spatial analysis</p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Configuration Bar - Spans 2 cols */}
        <div className="bento-card lg:col-span-2 flex-row items-center gap-6 justify-between flex-wrap">
          <SourceConfig currentSourceId={cardConfigs.controls} availableSources={sources} onSelect={(id) => updateCardSource('controls', id)} onUpdateSources={setSources} />
          <div className="flex-1 min-w-[300px]">
            <h2 className="text-bento-text-dim text-[11px] font-bold uppercase tracking-widest mb-4">Konfigurasi Perangkat</h2>
            <div className="flex gap-3">
              <div className="bg-bento-border/40 px-3 py-1.5 rounded-lg text-[11px] flex items-center gap-2 border border-bento-border">
                <div className="w-2 h-2 rounded-full bg-bento-accent shadow-[0_0_8px_var(--color-bento-accent)]" /> 
                Human Detect
              </div>
              <div className="bg-bento-border/40 px-3 py-1.5 rounded-lg text-[11px] flex items-center gap-2 border border-bento-border">
                <div className="w-2 h-2 rounded-full bg-bento-accent shadow-[0_0_8px_var(--color-bento-accent)]" /> 
                Shadow Filter
              </div>
              <div className="bg-bento-border/40 px-3 py-1.5 rounded-lg text-[11px] flex items-center gap-2 border border-bento-border opacity-50 italic">
                <div className="w-2 h-2 rounded-full bg-bento-text-dim" /> 
                Animal Alert Off
              </div>
            </div>
          </div>
          <div className="p-3 bg-bento-accent text-black font-extrabold text-xs rounded-lg uppercase tracking-tight shadow-[0_0_20px_rgba(0,255,136,0.2)]">
            Powered by EyeWatch AI Engine
          </div>
        </div>
      </main>
      
      <footer className="mt-12 text-center">
        <p className="text-[10px] font-mono tracking-[0.4em] text-bento-text-dim uppercase opacity-60">
          Neural-Synchronized Observation System
        </p>
      </footer>
    </div>
  );
}
