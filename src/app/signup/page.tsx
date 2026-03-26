"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { sounds } from '@/utils/sounds';
import { auth } from '@/lib/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';

export default function SignUpTerminal() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ name: '', id: '', key: '', tier: 'PRO' });

  const handleInput = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    sounds.clunk();
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.id, formData.key);
      await updateProfile(userCredential.user, { displayName: formData.name });
      
      sounds.beep();
      window.location.href = '/dashboard';
    } catch (err: any) {
      console.error("Signup Error:", err.code);
      sounds.warn();
      if (err.code === 'auth/email-already-in-use') {
        setError('> ERROR: EMAIL ALREADY REGISTERED.');
      } else if (err.code === 'auth/weak-password') {
        setError('> ERROR: KEY TOO WEAK. MIN 6 CHARS.');
      } else {
        setError(`> ERROR: ${err.code.split('/')[1].toUpperCase().replace(/-/g, '_')}`);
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
              <span>REGISTRATION PORTAL: UNRESTRICTED</span>
            </div>

            <div className="terminal-content">
              <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                <img src="/logo.png" alt="Logo" style={{ height: '80px', objectFit: 'contain', opacity: 0.9 }} />
              </div>
              <div className="text-glow-green" style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '2rem', textAlign: 'center' }}>
                REQUEST SYSTEM CLEARANCE
              </div>

              <form className="terminal-form" onSubmit={handleRegister}>
                <div className="terminal-field">
                  <label className="terminal-label">FULL NAME_</label>
                  <input 
                    type="text" 
                    name="name"
                    className="terminal-input" 
                    placeholder="Enter full legal name..." 
                    onChange={handleInput}
                    required 
                  />
                </div>

                <div className="terminal-field">
                  <label className="terminal-label">EMAIL ADDRESS_</label>
                  <input 
                    type="email" 
                    name="id"
                    className="terminal-input" 
                    placeholder="Enter email..." 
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
                    placeholder="Min 6 characters..." 
                    onChange={handleInput}
                    required 
                  />
                </div>

                <div className="terminal-field">
                  <label className="terminal-label">MODULE TIER_</label>
                  <select 
                    name="tier"
                    className="terminal-input" 
                    onChange={handleInput}
                  >
                    <option value="STANDARD">STANDARD MODULE</option>
                    <option value="PRO">PRO MODULE (RECOMMENDED)</option>
                    <option value="ENTERPRISE">ENTERPRISE CHASSIS</option>
                  </select>
                </div>

                {error && (
                  <div className="terminal-error-msg">
                    {error}
                  </div>
                )}

                {loading ? (
                  <div className="auth-processing">
                    <div className="auth-spinner"></div>
                    <span>REGISTERING ON MAIN DIVISION...</span>
                  </div>
                ) : (
                  <button type="submit" className="terminal-btn active">
                    REQUEST AUTHORIZATION
                  </button>
                )}
              </form>

              <div className="terminal-footer">
                <Link href="/signin" className="terminal-link">EXISTING KEY [SIGN IN]</Link>
              </div>
            </div>
            
            <div className="terminal-scanline"></div>
          </div>
        </div>
      </div>
    </main>
  );
}
