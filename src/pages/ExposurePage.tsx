import React, { useState } from 'react';
import { Search, ShieldAlert, ShieldCheck, Mail, AlertTriangle, Key, Lock, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';

export const ExposurePage: React.FC = () => {
  const [emailInput, setEmailInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async (emailToCheck?: string) => {
    const targetEmail = emailToCheck || emailInput;
    if (!targetEmail || !targetEmail.trim()) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/exposure/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail })
      });
      if (!res.ok) throw new Error('Exposure service error');
      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Failed to check breach exposure.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-semibold">
          <Mail className="w-3.5 h-3.5" /> F5 — Proactive Exposure Checker
        </div>
        <h1 className="text-3xl font-extrabold text-white">Check Email Exposure & Breach History</h1>
        <p className="text-gray-400 text-sm">
          Scan global database leak repositories to determine whether your identity or password hashes have been exposed in known corporate breaches.
        </p>
      </div>

      {/* Query Search Card */}
      <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-4 shadow-xl">
        <div className="relative">
          <input
            type="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="Enter email address (e.g. demo@example.com or your email)..."
            className="w-full bg-gray-950 border border-gray-700 rounded-xl py-4 pl-4 pr-36 text-gray-100 placeholder-gray-500 text-sm font-mono focus:outline-none focus:border-cyan-500"
            onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
          />
          <button
            onClick={() => handleCheck()}
            disabled={loading}
            className="absolute right-2 top-2 bottom-2 px-6 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-lg transition-all text-sm flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Check Status <ArrowRight className="w-4 h-4" /></>}
          </button>
        </div>

        {/* Demo Preset Buttons */}
        <div className="flex items-center gap-2 text-xs text-gray-400 font-mono pt-2">
          <span>Quick Demo Targets:</span>
          <button onClick={() => { setEmailInput('demo@example.com'); handleCheck('demo@example.com'); }} className="px-2.5 py-1 bg-gray-900 hover:bg-gray-800 border border-gray-700 text-cyan-300 rounded font-mono">
            demo@example.com
          </button>
          <button onClick={() => { setEmailInput('admin@test.com'); handleCheck('admin@test.com'); }} className="px-2.5 py-1 bg-gray-900 hover:bg-gray-800 border border-gray-700 text-cyan-300 rounded font-mono">
            admin@test.com
          </button>
        </div>

        {error && <div className="p-3 bg-red-950/50 border border-red-800 text-red-300 text-xs rounded-lg">{error}</div>}
      </div>

      {/* Exposure Result Container */}
      {result && (
        <div className="space-y-6">
          {/* Status Alert Panel */}
          <div className={`glass-panel p-6 rounded-2xl border flex items-center justify-between gap-4 ${
            result.status === 'exposed' ? 'border-red-900/60 bg-red-950/20 text-red-300' : 'border-emerald-900/60 bg-emerald-950/20 text-emerald-300'
          }`}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${result.status === 'exposed' ? 'bg-red-950 text-red-400' : 'bg-emerald-950 text-emerald-400'}`}>
                {result.status === 'exposed' ? <ShieldAlert className="w-7 h-7" /> : <ShieldCheck className="w-7 h-7" />}
              </div>
              <div>
                <div className="text-xs font-mono font-bold uppercase tracking-wider">EXPOSURE STATUS FOR {result.email}</div>
                <div className="text-xl font-extrabold text-white mt-0.5">
                  {result.status === 'exposed' ? `⚠ EXPOSED IN ${result.breachCount} KNOWN DATA LEAKS` : '🟢 NO KNOWN BREACH EXPOSURES FOUND'}
                </div>
              </div>
            </div>
          </div>

          {result.status === 'exposed' && (
            <>
              {/* Exposed Data Categories */}
              <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-3">
                <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
                  Compromised Data Categories
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.exposedCategories.map((cat: string, idx: number) => (
                    <span key={idx} className="px-3 py-1.5 bg-red-950/60 border border-red-800/80 text-red-300 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-400" /> {cat}
                    </span>
                  ))}
                </div>
              </div>

              {/* Monitored Breaches Table */}
              <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
                  Detailed Breach Records
                </h3>
                <div className="space-y-3">
                  {result.breaches.map((b: any, idx: number) => (
                    <div key={idx} className="p-4 bg-gray-950 rounded-xl border border-gray-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-sm">{b.name}</span>
                        <span className="text-xs font-mono text-gray-400">Leaked: {b.breachDate}</span>
                      </div>
                      <p className="text-gray-400 text-xs leading-relaxed">{b.description}</p>
                      <div className="text-xs font-mono text-cyan-400">
                        Exposed fields: {b.dataClasses.join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Remediation Steps */}
          <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-3">
            <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider text-emerald-400">
              Actionable Defense Recommendations
            </h3>
            <ul className="space-y-2 text-xs text-gray-300">
              {result.recommendations.map((rec: string, idx: number) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
