import React, { useState } from 'react';
import { Sliders, Shield, Lock, Save, Check } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [ssrfEnforce, setSsrfEnforce] = useState(true);
  const [maxRedirects, setMaxRedirects] = useState(5);
  const [demoMode, setDemoMode] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Platform Settings & Firewall Rules</h1>
        <p className="text-gray-400 text-sm mt-1">Configure active firewall scoring thresholds, SSRF isolation parameters, and threat detection engines.</p>
      </div>

      <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-6">
        <h2 className="text-white font-bold text-lg flex items-center gap-2 border-b border-gray-800 pb-3">
          <Shield className="w-5 h-5 text-cyan-400" /> Active SSRF Firewall Controls
        </h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-white text-sm">Enforce Strict SSRF Isolation</div>
              <div className="text-xs text-gray-400">Block all targets resolving to loopback (127.0.0.1), private subnets (10.x, 192.168.x), and cloud metadata endpoints.</div>
            </div>
            <input
              type="checkbox"
              checked={ssrfEnforce}
              onChange={(e) => setSsrfEnforce(e.target.checked)}
              className="w-5 h-5 accent-cyan-500 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between border-t border-gray-800 pt-4">
            <div>
              <div className="font-semibold text-white text-sm">Maximum HTTP Redirect Depth</div>
              <div className="text-xs text-gray-400">Limit the maximum number of intermediate redirect hops allowed during URL resolution.</div>
            </div>
            <select
              value={maxRedirects}
              onChange={(e) => setMaxRedirects(Number(e.target.value))}
              className="bg-gray-950 border border-gray-800 rounded-lg px-3 py-1.5 font-mono text-xs text-white"
            >
              <option value={3}>3 Hops</option>
              <option value={5}>5 Hops (Default)</option>
              <option value={10}>10 Hops</option>
            </select>
          </div>

          <div className="flex items-center justify-between border-t border-gray-800 pt-4">
            <div>
              <div className="font-semibold text-white text-sm">Deterministic Demo Mode Simulation</div>
              <div className="text-xs text-gray-400">Provide instant fallback simulation for PayPal quishing and Bitly redirect demo cases.</div>
            </div>
            <input
              type="checkbox"
              checked={demoMode}
              onChange={(e) => setDemoMode(e.target.checked)}
              className="w-5 h-5 accent-cyan-500 rounded cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-800 flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-2.5 bg-cyan-500 text-black font-bold rounded-xl text-sm hover:bg-cyan-400 transition-all flex items-center gap-2 shadow-glow-cyan"
          >
            {saved ? <Check className="w-4 h-4 text-black" /> : <Save className="w-4 h-4" />} Save Firewall Rules
          </button>
        </div>
      </div>
    </div>
  );
};
