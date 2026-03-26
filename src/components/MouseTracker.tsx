"use client";

import React, { useEffect } from 'react';

export default function MouseTracker() {
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Set global CSS variables for mouse position
      // Using window dimensions to get percentages or absolute values
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
      
      // Also set percentage values for easier calc()
      const px = (e.clientX / window.innerWidth) * 100;
      const py = (e.clientY / window.innerHeight) * 100;
      document.documentElement.style.setProperty('--mouse-px', `${px}%`);
      document.documentElement.style.setProperty('--mouse-py', `${py}%`);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return null; // This component doesn't render anything
}
