/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Shield, ShoppingCart, User, Key, X, AlertCircle, Clock } from 'lucide-react';

interface NavbarProps {
  currentRole: 'user' | 'admin';
  onChangeRole: (role: 'user' | 'admin') => void;
}

export function Navbar({ currentRole, onChangeRole }: NavbarProps) {
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinCode, setPinCode] = useState('');
  const [pinError, setPinError] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');

  // Serealize dynamic live clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleAdminSwitchClick = () => {
    if (currentRole === 'admin') return;
    setShowPinModal(true);
    setPinCode('');
    setPinError(false);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinCode === '1234') {
      onChangeRole('admin');
      setShowPinModal(false);
    } else {
      setPinError(true);
    }
  };

  return (
    <nav className="bg-slate-950/75 border-b border-slate-900/80 sticky top-0 z-40 px-4 py-3 backdrop-blur-md" id="navbar">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-tr from-emerald-400 via-teal-500 to-emerald-600 rounded-xl flex items-center justify-center text-white text-lg font-black shadow-lg shadow-emerald-500/10">
            K
          </div>
          <div>
            <span className="font-extrabold text-white text-sm tracking-widest uppercase block leading-none font-sans">KIOSKU</span>
            <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider mt-0.5 block">Automated TopUp Gateway</span>
          </div>
        </div>

        {/* Dynamic widgets */}
        <div className="flex items-center gap-3.5">
          {/* Live Clock Indicator */}
          <div className="hidden sm:flex items-center gap-1.5 bg-slate-900/60 border border-slate-800/60 px-3 py-1.5 rounded-full font-mono text-[10px] text-slate-350">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>{currentTime}</span>
          </div>

          {/* DUAL MODE CONTROLLER */}
          <div className="bg-slate-900/80 p-1 rounded-xl flex border border-slate-800/80 shadow-inner">
            <button
              onClick={() => onChangeRole('user')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wider uppercase transition flex items-center gap-1.5 cursor-pointer ${
                currentRole === 'user'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-950/50'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>User Portal</span>
            </button>
            
            <button
              onClick={handleAdminSwitchClick}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wider uppercase transition flex items-center gap-1.5 cursor-pointer ${
                currentRole === 'admin'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-950/50'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Hub</span>
            </button>
          </div>
        </div>

      </div>

      {/* ADMIN PASSCODE DIALOG */}
      {showPinModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-[320px] w-full text-center space-y-4">
            <div className="w-12 h-12 bg-emerald-950/85 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-xl mx-auto">
              <Key className="w-5 h-5" />
            </div>
            
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Verifikasi Keamanan Admin</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                Masukkan Kode Sandi PIN Admin untuk mengakses rincian penjualan, laba, dan data pricing.
              </p>
              <div className="mt-2 text-[10px] text-emerald-400 font-semibold bg-emerald-950/40 py-1.5 rounded-lg border border-emerald-900/40">
                PANTUAN PIN SIMULASI: <span className="font-mono font-black text-xs text-white">1234</span>
              </div>
            </div>

            <form onSubmit={handlePinSubmit} className="space-y-3">
              <input
                type="password"
                maxLength={4}
                required
                autoFocus
                placeholder="○ ○ ○ ○"
                value={pinCode}
                onChange={(e) => {
                  setPinError(false);
                  setPinCode(e.target.value.replace(/[^0-9]/g, ''));
                }}
                className="w-full bg-slate-950 border border-slate-800 py-2.5 rounded-xl text-center text-md font-mono tracking-widest text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />

              {pinError && (
                <div className="text-[10px] text-rose-400 font-medium flex items-center justify-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Sandi PIN Salah! Coba '1234'
                </div>
              )}

              <div className="flex gap-2.5 pt-1.5">
                <button
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2 rounded-xl text-xs transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-xl text-xs transition uppercase"
                >
                  Masuk Hub
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </nav>
  );
}
