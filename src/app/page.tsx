"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/signin');
  }, [router]);

  return (
    <div style={{ backgroundColor: '#050505', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="terminal-status-light amber pulse"></div>
      <span className="engraved-text" style={{ marginLeft: '1rem', color: '#666' }}>REDIRECTING TO ACCESS TERMINAL...</span>
    </div>
  );
}
