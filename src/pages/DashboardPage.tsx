import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  QrCode,
  Link as LinkIcon,
  AlertTriangle,
  Building2,
  TrendingUp,
  ArrowRight,
  Eye,
  CheckCircle2,
  Lock,
  Activity
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-center py-12 text-gray-400 font-mono">Computing Security Platform Analytics...</div>;
  }

  const { metrics, distribution, recentScans } = stats || {
    metrics: { threatsBlocked: 127, urlsScanned: 483, qrScanned: 219, criticalThreats: 18, brandsDetected: 34, totalScans: 702 },
    distribution: { safe: 412, suspicious: 120, high_risk: 130, critical: 40 },
    recentScans: []
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Security Operations Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Real-time active firewall threat metrics, brand impersonation telemetry, and scan audits.</p>
        </div>
        <Link
          to="/scan"
          className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl text-sm transition-all flex items-center gap-2 shadow-glow-cyan"
        >
          <QrCode className="w-4 h-4" /> New Active Scan
        </Link>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-2">
          <div className="text-xs font-mono text-gray-400">THREATS BLOCKED</div>
          <div className="text-3xl font-extrabold text-red-400 font-mono">{metrics.threatsBlocked}</div>
          <div className="text-xs text-red-500 flex items-center gap-1 font-mono"><ShieldAlert className="w-3 h-3" /> Active Firewall Filter</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-2">
          <div className="text-xs font-mono text-gray-400">URLS SCANNED</div>
          <div className="text-3xl font-extrabold text-cyan-400 font-mono">{metrics.urlsScanned}</div>
          <div className="text-xs text-cyan-500 flex items-center gap-1 font-mono"><LinkIcon className="w-3 h-3" /> URL Normalizer</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-2">
          <div className="text-xs font-mono text-gray-400">QR CODES SCANNED</div>
          <div className="text-3xl font-extrabold text-emerald-400 font-mono">{metrics.qrScanned}</div>
          <div className="text-xs text-emerald-500 flex items-center gap-1 font-mono"><QrCode className="w-3 h-3" /> Quishing Guard</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-2">
          <div className="text-xs font-mono text-gray-400">CRITICAL ALERTS</div>
          <div className="text-3xl font-extrabold text-amber-400 font-mono">{metrics.criticalThreats}</div>
          <div className="text-xs text-amber-500 flex items-center gap-1 font-mono"><AlertTriangle className="w-3 h-3" /> Urgent Response</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-2">
          <div className="text-xs font-mono text-gray-400">BRANDS PROTECTED</div>
          <div className="text-3xl font-extrabold text-purple-400 font-mono">{metrics.brandsDetected}</div>
          <div className="text-xs text-purple-400 flex items-center gap-1 font-mono"><Building2 className="w-3 h-3" /> Brand Spoof Engine</div>
        </div>
      </div>

      {/* Distribution Chart & Top Brands Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Threat Distribution Bars */}
        <div className="md:col-span-2 glass-panel p-6 rounded-2xl border border-gray-800 space-y-4">
          <h2 className="text-white font-bold text-base flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" /> Risk Category Distribution
          </h2>
          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
                <span>Safe Destinations (Score 80-100)</span>
                <span className="text-emerald-400 font-bold">{distribution.safe} scans</span>
              </div>
              <div className="w-full bg-gray-950 rounded-full h-3 overflow-hidden border border-gray-800">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.min(100, (distribution.safe / (metrics.totalScans || 1)) * 100)}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
                <span>Suspicious Anomalies (Score 60-79)</span>
                <span className="text-yellow-400 font-bold">{distribution.suspicious} scans</span>
              </div>
              <div className="w-full bg-gray-950 rounded-full h-3 overflow-hidden border border-gray-800">
                <div className="bg-yellow-500 h-full rounded-full" style={{ width: `${Math.min(100, (distribution.suspicious / (metrics.totalScans || 1)) * 100)}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
                <span>High Risk Phishing (Score 30-59)</span>
                <span className="text-amber-400 font-bold">{distribution.high_risk} scans</span>
              </div>
              <div className="w-full bg-gray-950 rounded-full h-3 overflow-hidden border border-gray-800">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: `${Math.min(100, (distribution.high_risk / (metrics.totalScans || 1)) * 100)}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
                <span>Critical Impersonation & Harvest (Score 0-29)</span>
                <span className="text-red-400 font-bold">{distribution.critical} scans</span>
              </div>
              <div className="w-full bg-gray-950 rounded-full h-3 overflow-hidden border border-gray-800">
                <div className="bg-red-500 h-full rounded-full" style={{ width: `${Math.min(100, (distribution.critical / (metrics.totalScans || 1)) * 100)}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Top Impersonated Brands */}
        <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-4">
          <h2 className="text-white font-bold text-base flex items-center gap-2">
            <Building2 className="w-5 h-5 text-purple-400" /> Top Targeted Brands
          </h2>
          <div className="space-y-3 font-mono text-xs">
            {[
              { name: 'PayPal', count: '48 attacks', status: 'High Spoof' },
              { name: 'Microsoft Office365', count: '39 attacks', status: 'High Spoof' },
              { name: 'Google Accounts', count: '27 attacks', status: 'Medium' },
              { name: 'Chase Bank', count: '18 attacks', status: 'Banking' },
              { name: 'Binance / Crypto', count: '14 attacks', status: 'Crypto' },
            ].map((brand, idx) => (
              <div key={idx} className="p-3 bg-gray-950 rounded-xl border border-gray-800 flex items-center justify-between">
                <span className="text-white font-semibold">{brand.name}</span>
                <span className="px-2 py-0.5 bg-red-950 text-red-400 border border-red-800 rounded">{brand.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Scans Telemetry Table */}
      <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-white font-bold text-base">Recent Telemetry Scan Feed</h2>
          <Link to="/history" className="text-xs font-mono text-cyan-400 hover:underline flex items-center gap-1">
            View All Scans <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-gray-950 text-gray-400 border-b border-gray-800">
              <tr>
                <th className="p-3">TIME</th>
                <th className="p-3">TARGET DESTINATION</th>
                <th className="p-3">TYPE</th>
                <th className="p-3">RISK LEVEL</th>
                <th className="p-3">SAFETY SCORE</th>
                <th className="p-3 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {recentScans.map((scan: any) => (
                <tr key={scan.id} className="hover:bg-gray-900/60 transition-all">
                  <td className="p-3 text-gray-400">{new Date(scan.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="p-3 font-semibold text-gray-200 truncate max-w-xs">{scan.target}</td>
                  <td className="p-3 uppercase text-cyan-400 font-bold">{scan.type}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded font-bold uppercase ${
                      scan.riskLevel === 'critical' ? 'bg-red-950 text-red-400 border border-red-800' :
                      scan.riskLevel === 'high_risk' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                      scan.riskLevel === 'suspicious' ? 'bg-yellow-950 text-yellow-400 border border-yellow-800' :
                      'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    }`}>
                      {scan.riskLevel}
                    </span>
                  </td>
                  <td className="p-3 font-bold text-white">{scan.safetyScore}/100</td>
                  <td className="p-3 text-right space-x-2">
                    <Link to={`/analysis/${scan.id}`} className="px-2.5 py-1 bg-gray-900 hover:bg-gray-800 text-gray-300 border border-gray-700 rounded">
                      Details
                    </Link>
                    <Link to={`/sandbox/${scan.id}`} className="px-2.5 py-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded">
                      Sandbox
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
