"use client";

import React, { useState, useEffect, useRef } from 'react';
import { sounds } from '@/utils/sounds';
import KPIDialPanel from '@/components/KPIDialPanel';
import Radar from '@/components/Radar';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';

type DashboardView = 'overview' | 'kpi' | 'radar' | 'patch-bay' | 'logs' | 'profile' | 'settings';

interface LogEntry {
  id: number;
  time: string;
  msg: string;
  type: 'info' | 'warn' | 'success';
}

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const [activeView, setActiveView] = useState<DashboardView>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Real-time Data Streams
  const [cpuLoad, setCpuLoad] = useState(45);
  const [networkPing, setNetworkPing] = useState(12);
  const [trafficFlow, setTrafficFlow] = useState(72);
  const [conversionRate, setConversionRate] = useState(88);
  const [errorRate, setErrorRate] = useState(14);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const logIdRef = useRef(0);

  useEffect(() => {
    setMounted(true);
    const driftInterval = setInterval(() => {
      setCpuLoad(prev => Math.max(10, Math.min(95, prev + (Math.random() - 0.5) * 8)));
      setNetworkPing(prev => Math.max(5, Math.min(60, prev + (Math.random() - 0.5) * 4)));
      setTrafficFlow(prev => Math.max(0, Math.min(100, prev + (Math.random() - 0.5) * 5)));
      setConversionRate(prev => Math.max(0, Math.min(100, prev + (Math.random() - 0.5) * 3)));
      setErrorRate(prev => Math.max(0, Math.min(40, prev + (Math.random() - 0.5) * 2)));
    }, 1500);

    const generateLog = () => {
      const types: LogEntry['type'][] = ['info', 'info', 'info', 'warn', 'success'];
      const actions = ["PACKET PROCESSED IN NODE_0", "LATENCY BUFFER STABILIZED", "ANOMALY DETECTION SWEEP COMPLETE", "CACHE FRAGMENT RECLAIMED", "LOGIC GATE SYNC SUCCESSFUL"];
      const newLog: LogEntry = {
        id: logIdRef.current++,
        time: new Date().toLocaleTimeString('en-US', {hour12:false}),
        msg: `${actions[Math.floor(Math.random()*actions.length)]}${Math.floor(Math.random()*9)}`,
        type: types[Math.floor(Math.random()*types.length)]
      };
      setLogs(prev => [newLog, ...prev].slice(0, 50));
    };

    const logInterval = setInterval(generateLog, 3000);
    generateLog();
    return () => { clearInterval(driftInterval); clearInterval(logInterval); };
  }, []);

  const switchView = (view: DashboardView) => {
    sounds.click();
    setActiveView(view);
    setIsSidebarOpen(false);
  };

  if (!mounted) return null;

  return (
    <div className="dashboard-env">
      <header className="dashboard-header">
        <div className="header-left">
          <button className="hamburger-btn" onClick={() => { sounds.clunk(); setIsSidebarOpen(!isSidebarOpen); }}>
            <div className={`ham-bar ${isSidebarOpen ? 'active' : ''}`}></div>
            <div className={`ham-bar ${isSidebarOpen ? 'active' : ''}`}></div>
            <div className={`ham-bar ${isSidebarOpen ? 'active' : ''}`}></div>
          </button>
          <div className="system-node desktop-only">
            <div className="led-indicator green"></div>
            <span className="engraved-text" style={{ fontSize: '0.65rem' }}>NODE_01: ONLINE</span>
          </div>
        </div>
        <div className="system-wordmark">
          <img src="/logo.png" alt="METRIKFORGE" style={{ height: '24px', objectFit: 'contain' }} />
        </div>
        <div className="system-clock">
          <span className="engraved-text desktop-only" style={{ fontSize: '0.65rem' }}>ENGINEER_ALPHA</span>
          <div className="led-indicator amber animate-pulse"></div>
        </div>
      </header>

      <div className="dashboard-main">
        {isSidebarOpen && <div className="sidebar-backdrop" onClick={() => setIsSidebarOpen(false)}></div>}
        <nav className={`dashboard-sidebar ${isSidebarOpen ? 'open' : ''}`}>
          
          {/* Primary Data Modules */}
          <div className="sidebar-section">
            <div className="engraved-text sidebar-heading">DATA SUITE</div>
            <div className="nav-stack">
              <NavButton label="OVERVIEW" icon="📊" active={activeView === 'overview'} onClick={() => switchView('overview')} />
              <NavButton label="KPI CONTROL" icon="⚙" active={activeView === 'kpi'} onClick={() => switchView('kpi')} />
              <NavButton label="RADAR ARRAY" icon="🛰" active={activeView === 'radar'} onClick={() => switchView('radar')} />
              <NavButton label="LOGIC PATCH" icon="🔌" active={activeView === 'patch-bay'} onClick={() => switchView('patch-bay')} />
              <NavButton label="SYSTEM LOGS" icon="📜" active={activeView === 'logs'} onClick={() => switchView('logs')} />
            </div>
          </div>

          {/* Secondary Admin Modules */}
          <div className="sidebar-section" style={{ marginTop: '2rem' }}>
            <div className="engraved-text sidebar-heading">SYSTEM ADMIN</div>
            <div className="nav-stack">
              <NavButton label="PROFILE" icon="👤" active={activeView === 'profile'} onClick={() => switchView('profile')} />
              <NavButton label="SETTINGS" icon="🛠" active={activeView === 'settings'} onClick={() => switchView('settings')} />
            </div>
          </div>

          <div className="sidebar-section" style={{ marginTop: 'auto' }}>
            <div className="engraved-text sidebar-heading">HARDWARE STATUS</div>
            <div className="mini-telemetry-stack">
              <MiniMeter label="LOGIC" value={cpuLoad} />
              <MiniMeter label="BUFFER" value={networkPing * 2} color="#33ccff" />
            </div>
          </div>

          <div className="sidebar-footer">
            <button 
              className="btn-physical btn-record logout-btn" 
              style={{ background: '#300', borderColor: '#600', color: '#f55' }} 
              onClick={async () => {
                await signOut(auth);
                window.location.href = '/signin';
              }}
            >
              LOGOUT TERMINAL
            </button>
          </div>
        </nav>

        <section className="command-stage scroll-hidden">
          {activeView === 'overview' && <OverviewView traffic={trafficFlow} conversion={conversionRate} errors={errorRate} recentLogs={logs.slice(0, 8)} />}
          {activeView === 'kpi' && <KPIView errors={errorRate} />}
          {activeView === 'radar' && <RadarView />}
          {activeView === 'logs' && <LogsView logs={logs} />}
          {activeView === 'profile' && <ProfileView />}
          {activeView === 'settings' && <SettingsView />}
          {activeView === 'patch-bay' && <PatchBayView load={cpuLoad} />}
        </section>
      </div>
      <div className="dashboard-scanline"></div>
    </div>
  );
}

/* --- RE-ENGINEERED SUB-VIEWS --- */

function OverviewView({ traffic, conversion, errors, recentLogs }: { traffic: number, conversion: number, errors: number, recentLogs: LogEntry[] }) {
  return (
    <div className="view-grid">
      <div className="grid-main">
        <div className="panel-metal mb-6">
          <div className="screw screw-tl"></div><div className="screw screw-tr"></div><div className="screw screw-bl"></div><div className="screw screw-br"></div>
          <div className="engraved-text mb-6">REAL-TIME PERFORMANCE TELEMETRY</div>
          <div className="grid-2 gap-8">
            <HorizontalVUMeter label="TRAFFIC DENSITY" value={traffic} />
            <HorizontalVUMeter label="CONVERSION FLOW" value={conversion} />
            <HorizontalVUMeter label="ERROR FREQUENCY" value={errors} color="var(--led-red)" />
            <HorizontalVUMeter label="LATENCY OVERHEAD" value={Math.random()*40} color="#33ccff" />
          </div>
        </div>
        <div className="panel-metal">
          <div className="screw screw-tl"></div><div className="screw screw-tr"></div>
          <div className="engraved-text mb-6">LOGIC PROCESSOR HEATMAP (CLUSTER_A)</div>
          <div className="heatmap-display">
            {[...Array(96)].map((_, i) => (
              <div key={i} className="heatmap-cell" style={{ opacity: 0.1 + Math.random() * 0.9, backgroundColor: Math.random() > 0.9 ? 'var(--led-red)' : 'var(--led-green)' }}></div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid-sidebar">
        <div className="panel-metal h-full dark overflow-hidden flex flex-col">
          <div className="engraved-text mb-4">LIVE EVENT FEED</div>
          <div className="terminal-feed flex-1">
            {recentLogs.map(log => (
              <div key={log.id} className={`feed-line ${log.type === 'warn' ? 'warning' : 'success'}`}>
                &gt; {log.time} : {log.msg}
              </div>
            ))}
            <div className="feed-line blink-line">_</div>
          </div>
          <div className="uptime-plate mt-4">
             <div className="engraved-text" style={{fontSize: '0.45rem'}}>SYSTEM UPTIME</div>
             <div className="uptime-val">128:44:02:11</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function KPIView({ errors }: { errors: number }) {
  return (
    <div className="view-grid">
      <div className="grid-main">
        <div className="panel-metal h-full">
          <div className="engraved-text mb-8 text-center">MASTER THRESHOLD ENGINEERING</div>
          <KPIDialPanel bare={true} />
        </div>
      </div>
      <div className="grid-sidebar">
        <div className="panel-metal mb-6">
          <div className="engraved-text mb-4">GOAL PROGRESS</div>
          <div className="progress-meter">
            <div className="meter-fill" style={{height: '75%'}}></div>
            <div className="meter-markers"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
          </div>
        </div>
        <div className="panel-metal dark">
          <div className="engraved-text mb-4">VIOLATION LOG</div>
          <div className="terminal-feed mini-feed">
            <div className="feed-line warning">&gt; THR OVERLOAD</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RadarView() {
  return (
    <div className="view-grid">
      <div className="grid-main flex flex-col"><div className="panel-metal flex-1 flex flex-col items-center justify-center"><Radar /><div className="engraved-text mt-8">LONG-RANGE PREDICTIVE ARRAY (MK-4)</div></div></div>
      <div className="grid-sidebar"><div className="panel-metal mb-6"><div className="engraved-text mb-4">SECTOR STATISTICS</div>{['7G','4A','9C','2B'].map(s => (<div key={s} className="sidebar-stat-row"><span>SEC_{s}</span><span className="text-glow-green">99.2%</span></div>))}</div></div>
    </div>
  );
}

function PatchBayView({ load }: { load: number }) {
  return (
    <div className="view-grid">
      <div className="grid-main"><div className="panel-metal h-full"><div className="engraved-text mb-6">LOGIC NODES (ROOT_DISTRIBUTION)</div><div className="patch-bay-grid large-grid">{[...Array(30)].map((_, i) => (<div key={i} className="patch-jack"><div className={`jack-led ${load > (i*3.3) ? 'active' : ''}`}></div><div className="jack-inner"></div></div>))}</div></div></div>
      <div className="grid-sidebar"><div className="panel-metal"><div className="engraved-text mb-4">NODE TOPOLOGY</div><div className="topology-list"><div className="topo-item active">● NODE_ALPHA (MASTER)</div></div></div></div>
    </div>
  );
}

function LogsView({ logs }: { logs: LogEntry[] }) {
  return (
    <div className="panel-metal h-full dark flex flex-col">
      <div className="flex justify-between items-center mb-6"><div className="engraved-text">SYSTEM ARCHIVE PROTOCOL V.1</div><div className="flex gap-4"><button className="btn-tiny">EXPORT_.CSV</button></div></div>
      <div className="terminal-feed flex-1 large-feed">{logs.map(log => (<div key={log.id} className="feed-line">[{log.time}] [SYSTEM_OK] : {log.msg}</div>))}<div className="feed-line blink-line">_</div></div>
    </div>
  );
}

function ProfileView() {
  return (
    <div className="panel-metal h-full flex flex-col">
      <div className="engraved-text mb-12">ENGINEER CLEARANCE PROFILE [RESTRICTED]</div>
      <div className="flex gap-12 items-center mb-12">
        <div className="profile-photo" style={{ width: '160px', height: '160px' }}></div>
        <div className="flex-1 grid-2 gap-8">
           <div className="info-plate"><span className="label">DESIGNATION:</span> ALPHA_ENG_01</div>
           <div className="info-plate"><span className="label">SECURITY_ID:</span> #0299-44-X</div>
           <div className="info-plate"><span className="label">PRIMARY_SECTOR:</span> METRICS_CHASSIS</div>
           <div className="info-plate"><span className="label">CLEARANCE:</span> LEVEL 4 (SUPERVISOR)</div>
           <div className="info-plate"><span className="label">JOIN_DATE:</span> MAR-2024</div>
           <div className="info-plate"><span className="label">LAST_ACCESS:</span> TODAY 12:44:02</div>
        </div>
      </div>
      <div className="panel-metal dark flex-1">
         <div className="engraved-text mb-4">ACCESS HISTORY</div>
         <div className="terminal-feed mini-feed">
            <div className="feed-line success">&gt; LOGIN SUCCESSFUL (TERMINAL_7)</div>
            <div className="feed-line">&gt; CONFIGURATION CHANGE DETECTED — KPI_SET:32</div>
         </div>
      </div>
    </div>
  );
}

function SettingsView() {
  return (
    <div className="view-grid">
      <div className="grid-main">
        <div className="panel-metal h-full">
           <div className="engraved-text mb-8">GLOBAL SYSTEM CONFIGURATION</div>
           <div className="flex flex-col gap-6">
              <ToggleSwitch label="AUTONOMOUS RECOVERY PROTOCOL" active />
              <ToggleSwitch label="REAL-TIME RADAR SWEEP" active />
              <ToggleSwitch label="OVERLOAD THERMAL SHUTDOWN" active />
              <ToggleSwitch label="CROSS-NODE DATA CROSSTALK" />
              <ToggleSwitch label="EXTERNAL SYSTEM LOGGING" />
              <ToggleSwitch label="PREDICTIVE CACHE ARCHIVE" active />
           </div>
        </div>
      </div>
      <div className="grid-sidebar flex flex-col gap-6">
          <div className="panel-metal">
             <div className="engraved-text mb-6">API CREDENTIALS</div>
             <div className="terminal-input mb-4 text-xs">AK_7721_XXXX_MF01</div>
             <div className="terminal-input text-xs">AK_8812_XXXX_MFX9</div>
          </div>
          <div className="panel-metal flex-1">
             <div className="engraved-text mb-6">SYSTEM VERSIONS</div>
             <div className="topo-item active">● CORE: V.2.1.2</div>
             <div className="topo-item active">● UI: SK-ANALOG_V3</div>
             <div className="topo-item active">● DATA: MF_REALTIME_B</div>
          </div>
      </div>
    </div>
  );
}

/* UI UTILITIES */

function ToggleSwitch({ label, active = false }: { label: string, active?: boolean }) {
  const [isOn, setIsOn] = useState(active);
  const toggle = () => { sounds[isOn ? 'click' : 'clunk'](); setIsOn(!isOn); };
  return ( <div className="toggle-row" onClick={toggle}> <div className={`rocker-switch mini ${isOn ? 'on' : ''}`}><div className="rocker-button"></div></div> <span className="label-text" style={{ color: isOn ? '#fff' : '#666' }}>{label}</span> </div> );
}

function NavButton({ label, icon, active, onClick }: { label: string, icon: string, active: boolean, onClick: () => void }) {
  return ( <button className={`sidebar-nav-btn ${active ? 'active' : ''}`} onClick={onClick}> <span className="nav-icon">{icon}</span> <span className="nav-label">{label}</span> {active && <div className="nav-indicator-led"></div>} </button> );
}

function MiniMeter({ label, value, color = "#39ff14" }: { label: string, value: number, color?: string }) {
  return ( <div className="sidebar-mini-meter"><div className="meter-header"> <span className="engraved-text" style={{ fontSize: '0.45rem' }}>{label}</span> <span style={{ fontSize: '0.6rem', color }}>{Math.round(value)}%</span> </div> <div className="meter-track"> <div className="meter-fill" style={{ width: `${value}%`, backgroundColor: color }}></div> </div> </div> );
}

function HorizontalVUMeter({ label, value, color = "var(--led-green)" }: { label: string, value: number, color?: string }) {
  return ( <div className="horiz-vu"><div className="vu-label-row"><span className="engraved-text" style={{ fontSize: '0.55rem' }}>{label}</span><span style={{ color, fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>{Math.round(value)}%</span></div><div className="vu-track"><div className="vu-bar" style={{ width: `${value}%`, backgroundColor: color }}></div><div className="vu-notches">{[...Array(10)].map((_, i) => <div key={i} className="vu-notch"></div>)}</div></div></div> );
}
