"use client";

import React from 'react';

export default function Radar() {
  return (
    <div className="radar">
      <div className="radar-sweep"></div>
      <div className="radar-blip" style={{ top: '60px', left: '120px', animationDelay: '0.8s' }}></div>
      <div className="radar-blip" style={{ top: '150px', left: '70px', animationDelay: '2.5s' }}></div>
      {/* Decorative grid nodes */}
      <div className="radar-grid"></div>
    </div>
  );
}
