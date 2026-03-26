"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { sounds } from '@/utils/sounds';

interface KPIDial {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  threshold: number;
  liveValue: number;
  higherIsBetter: boolean; // true = we WANT high values (like Uptime), false = we want LOW (like Latency)
}

const initialDials: KPIDial[] = [
  { id: 'latency',  label: 'MAX LATENCY',     unit: 'ms',  min: 50,  max: 500,  threshold: 200, liveValue: 0, higherIsBetter: false },
  { id: 'uptime',   label: 'MIN UPTIME',       unit: '%',   min: 90,  max: 100,  threshold: 99,  liveValue: 0, higherIsBetter: true  },
  { id: 'convrate', label: 'CONV. RATE TARGET', unit: '%',   min: 1,   max: 20,   threshold: 8,   liveValue: 0, higherIsBetter: true  },
  { id: 'errrate',  label: 'MAX ERROR RATE',   unit: '%',   min: 0.1, max: 10,   threshold: 2,   liveValue: 0, higherIsBetter: false },
];

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

function KnobDial({ dial, onThresholdChange }: { dial: KPIDial, onThresholdChange: (id: string, val: number) => void }) {
  const dialRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const lastY = useRef(0);

  const pct = (dial.threshold - dial.min) / (dial.max - dial.min);
  const angle = lerp(-145, 145, pct); // -145deg to +145deg rotation range

  const livePct = (dial.liveValue - dial.min) / (dial.max - dial.min);
  const isBreached = dial.higherIsBetter
    ? dial.liveValue < dial.threshold
    : dial.liveValue > dial.threshold;

  const handleMouseDown = (e: React.MouseEvent) => {
    dragging.current = true;
    lastY.current = e.clientY;
    e.preventDefault();
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!dragging.current) return;
    const dy = lastY.current - e.clientY; // up = increase
    lastY.current = e.clientY;
    const range = dial.max - dial.min;
    const delta = (dy / 200) * range;
    const newVal = Math.min(dial.max, Math.max(dial.min, dial.threshold + delta));
    onThresholdChange(dial.id, newVal);
  }, [dial, onThresholdChange]);

  const handleMouseUp = useCallback(() => {
    if (dragging.current) {
      dragging.current = false;
      sounds.click();
    }
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return (
    <div className="kpi-dial-cell">
      {/* Status LED header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div className="engraved-text" style={{ fontSize: '0.75rem' }}>{dial.label}</div>
        <div className={`led-indicator ${isBreached ? 'red animate-pulse' : 'green'}`} style={{ width: '12px', height: '12px', margin: 0 }}></div>
      </div>

      {/* The Potentiometer Knob */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
        <div
          ref={dialRef}
          className={`pot-knob ${isBreached ? 'knob-breach' : ''}`}
          style={{ transform: `rotate(${angle}deg)` }}
          onMouseDown={handleMouseDown}
        >
          <div className="knob-marker"></div>
        </div>

        {/* Threshold Display */}
        <div className="knob-display">
          <div className="engraved-text" style={{ fontSize: '0.6rem' }}>THRESHOLD</div>
          <div className={`knob-value ${isBreached ? 'value-breach' : ''}`}>
            {Number.isInteger(dial.max) ? Math.round(dial.threshold) : dial.threshold.toFixed(1)}{dial.unit}
          </div>
        </div>

        {/* Mini Live Bar */}
        <div style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span className="engraved-text" style={{ fontSize: '0.6rem' }}>LIVE</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: isBreached ? 'var(--led-red)' : 'var(--led-green)' }}>
              {Number.isInteger(dial.max) ? Math.round(dial.liveValue) : dial.liveValue.toFixed(1)}{dial.unit}
            </span>
          </div>
          <div className="live-bar-track">
            <div
              className={`live-bar-fill ${isBreached ? 'bar-breach' : ''}`}
              style={{ width: `${Math.min(100, livePct * 100)}%` }}
            ></div>
            {/* Threshold marker line on bar */}
            <div className="bar-threshold-marker" style={{ left: `${pct * 100}%` }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function KPIDialPanel({ bare = false }: { bare?: boolean }) {
  const [dials, setDials] = useState<KPIDial[]>(initialDials);
  const [troubleProtocol, setTroubleProtocol] = useState<string[]>([]);
  const [systemStatus, setSystemStatus] = useState<'NOMINAL' | 'BREACH DETECTED' | 'CRITICAL'>('NOMINAL');

  // Simulate live values
  useEffect(() => {
    const interval = setInterval(() => {
      setDials(prev => prev.map(d => {
        const center: Record<string, number> = { latency: 185, uptime: 98.5, convrate: 7.2, errrate: 1.8 };
        const noise = (Math.random() - 0.5) * (d.max - d.min) * 0.05;
        const newLive = Math.min(d.max, Math.max(d.min, center[d.id] + noise));
        return { ...d, liveValue: newLive };
      }));
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  // Check for breaches and fire sound/alerts
  useEffect(() => {
    const breachedDials = dials.filter(d =>
      d.higherIsBetter ? d.liveValue < d.threshold : d.liveValue > d.threshold
    );

    const alerts: string[] = [];
    breachedDials.forEach(d => {
      alerts.push(`> [${d.id.toUpperCase()}] BREACH: ${Number.isInteger(d.max) ? Math.round(d.liveValue) : d.liveValue.toFixed(1)}${d.unit} EXCEEDS THRESHOLD OF ${Number.isInteger(d.max) ? Math.round(d.threshold) : d.threshold.toFixed(1)}${d.unit}`);
    });

    if (breachedDials.length > 0 && troubleProtocol.length === 0) {
      sounds.warn();
    }

    setTroubleProtocol(alerts);
    setSystemStatus(
      breachedDials.length === 0 ? 'NOMINAL' :
      breachedDials.length >= 2 ? 'CRITICAL' : 'BREACH DETECTED'
    );
  }, [dials, troubleProtocol.length]);

  const handleThresholdChange = (id: string, val: number) => {
    setDials(prev => prev.map(d => d.id === id ? { ...d, threshold: val } : d));
  };

  return (
    <div 
      className={bare ? "" : "panel-metal"} 
      style={{ padding: bare ? '0' : '3rem', border: bare ? 'none' : undefined, boxShadow: bare ? 'none' : undefined }}
    >
      {!bare && (
        <>
          <div className="screw screw-tl"></div><div className="screw screw-tr"></div>
          <div className="screw screw-bl"></div><div className="screw screw-br"></div>
        </>
      )}

      {/* Panel Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: bare ? '1.5rem' : '3rem', 
        borderBottom: '2px solid #111', 
        paddingBottom: '1.5rem' 
      }}>
        <div>
          <div className="engraved-text" style={{ marginBottom: '0.5rem', fontSize: bare ? '0.5rem' : '0.75rem' }}>
            KPI THRESHOLD ENGINEERING — ANALOG SERIES
          </div>
          <h2 style={{ margin: 0, fontSize: bare ? '1.2rem' : '1.8rem' }}>CONTROL BOARD MK-II</h2>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className={`system-status-badge status-${systemStatus === 'NOMINAL' ? 'ok' : systemStatus === 'BREACH DETECTED' ? 'warn' : 'crit'}`} style={{ fontSize: bare ? '0.65rem' : '0.85rem' }}>
            <div className={`led-indicator ${systemStatus === 'NOMINAL' ? 'green' : systemStatus === 'BREACH DETECTED' ? 'amber' : 'red'} animate-pulse`} style={{ width: bare ? '10px' : '14px', height: bare ? '10px' : '14px', margin: 0 }}></div>
            SYS: {systemStatus}
          </div>
          <div className="engraved-text" style={{ fontSize: '0.6rem', marginTop: '0.5rem' }}>DRAG KNOB ↑↓ TO SET THRESHOLD</div>
        </div>
      </div>

      {/* Dial Grid */}
      <div className="kpi-dial-grid" style={{ gap: bare ? '1rem' : '2rem' }}>
        {dials.map(d => (
          <KnobDial key={d.id} dial={d} onThresholdChange={handleThresholdChange} />
        ))}
      </div>

      {/* Trouble Protocol Terminal */}
      {troubleProtocol.length > 0 && (
        <div className="trouble-protocol" style={{ marginTop: bare ? '1.5rem' : '3rem', padding: bare ? '1rem' : '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontWeight: 900, color: 'var(--led-red)', letterSpacing: '2px', fontSize: bare ? '0.7rem' : '0.85rem' }}>⚠ TROUBLE PROTOCOL ENGAGED</span>
            <span className="plate-label" style={{ background: '#ff3333', color: '#fff', border: 'none', fontSize: '0.6rem' }}>LIVE</span>
          </div>
          {troubleProtocol.slice(0, bare ? 3 : 6).map((line, i) => (
            <div key={i} style={{ marginBottom: '0.4rem', animation: 'flicker 0.2s infinite', fontSize: bare ? '0.6rem' : '0.8rem' }}>{line}</div>
          ))}
        </div>
      )}

      {systemStatus === 'NOMINAL' && (
        <div className="nominal-status" style={{ marginTop: bare ? '1.5rem' : '3rem', padding: bare ? '1rem' : '2rem', fontSize: bare ? '0.65rem' : '0.85rem' }}>
          <span>{'>'} ALL SYSTEMS WITHIN ENGINEERED BOUNDS.</span>
          <span>{'>'} AI LOGIC GATE: STANDBY MODE.</span>
        </div>
      )}
    </div>
  );
}
