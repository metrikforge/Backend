"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { sounds } from '@/utils/sounds';

interface PowerContextType {
  isPowerOn: boolean;
  togglePower: () => void;
  triggerEmergencyStop: () => void;
}

const PowerContext = createContext<PowerContextType | undefined>(undefined);

export function PowerProvider({ children }: { children: ReactNode }) {
  const [isPowerOn, setIsPowerOn] = useState(true);

  const togglePower = () => {
    if (isPowerOn) {
      sounds.click();
      setIsPowerOn(false);
    } else {
      sounds.clunk();
      setIsPowerOn(true);
    }
  };

  const triggerEmergencyStop = () => {
    if (!isPowerOn) return;
    sounds.warn(); // Warning beep first
    setTimeout(() => {
      sounds.clunk(); // Final shutoff clunk
    }, 300);
    setIsPowerOn(false);
  };

  return (
    <PowerContext.Provider value={{ isPowerOn, togglePower, triggerEmergencyStop }}>
      <div className={isPowerOn ? 'power-on' : 'power-off-blocked'}>
        {children}
      </div>
    </PowerContext.Provider>
  );
}

export function usePower() {
  const context = useContext(PowerContext);
  if (context === undefined) {
    throw new Error('usePower must be used within a PowerProvider');
  }
  return context;
}
