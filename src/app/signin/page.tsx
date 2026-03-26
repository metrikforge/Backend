"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { sounds } from '@/utils/sounds';
import { auth } from '@/lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

export default function SignInTerminal() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState({ id: '', key: '' });

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    sounds.clunk();
    
    try {
      await signInWithEmailAndPassword(auth, formData.id, formData.key);
      sounds.beep();
      window.location.href = '/dashboard';
    } catch (err: any) {
      console.error("Auth Error:", err.code);
      sounds.warn();
      setError(true);
      if (err.code === 'auth/invalid-credential') {
        setErrorMessage('> ERROR: INVALID ACCESS KEY OR ID.');
      } else if (err.code === 'auth/too-many-requests') {
        setErrorMessage('> ERROR: TOO MANY ATTEMPTS. TERMINAL LOCKED.');
      } else {
        setErrorMessage(`> ERROR: ${err.code.toUpperCase()}`);
      }
      setLoading(false);
    }
  };

  return (
    <main className="terminal-page">
      <div className="terminal-case">
        <div className="screw screw-tl"></div><div className="screw screw-tr"></div>
        <div className="screw screw-bl"></div><div className="screw screw-br"></div>
        
        <div className="terminal-bezel">
          <div className="terminal-screen crt-effect">
            <div className="terminal-header">
              <div className="terminal-status-light amber pulse"></div>
              <span>SYSTEM ACCESS: RESTRICTED</span>
            </div>

            <div className="terminal-content">
              <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                <img src="/logo.png" alt="Logo" style={{ height: '80px', objectFit: 'contain', opacity: 0.9 }} />
              </div>
              <div className="text-glow-green" style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '2rem', textAlign: 'center' }}>
                METRIKFORGE ACCESS TERMINAL
              </div>

              <form className="terminal-form" onSubmit={handleLogin}>
                <div className="terminal-field">
                  <label className="terminal-label">EMAIL ADDRESS_</label>
                  <input 
                    type="email" 
                    name="id"
                    className="terminal-input" 
                    placeholder="Enter email..." 
                    value={formData.id}
                    onChange={handleInput}
                    required 
                  />
                </div>

                <div className="terminal-field">
                  <label className="terminal-label">SECURITY KEY_</label>
                  <input 
                    type="password" 
                    name="key"
                    className="terminal-input" 
                    placeholder="••••••••" 
                    value={formData.key}
                    onChange={handleInput}
                    required 
                  />
                </div>

                {error && (
                  <div className="terminal-error-msg">
                    {errorMessage || '> ERROR: ACCESS DENIED.'}
                  </div>
                )}

                {loading ? (
                  <div className="auth-processing">
                    <div className="auth-spinner"></div>
                    <span>DECRYPTING AUTHORIZATION...</span>
                  </div>
                ) : (
                  <button type="submit" className="terminal-btn active">
                    INITIALIZE ACCESS
                  </button>
                )}
              </form>

              <div className="terminal-footer">
                <Link href="/signup" className="terminal-link">REQUEST CLEARANCE [SIGN UP]</Link>
              </div>
            </div>
            
            <div className="terminal-scanline"></div>
          </div>
        </div>
      </div>
    </main>
  );
}
