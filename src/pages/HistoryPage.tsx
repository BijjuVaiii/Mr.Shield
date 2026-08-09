import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShieldAlert, ArrowRight, Eye, RefreshCw } from 'lucide-react';

export const HistoryPage: React.FC = () => {
  const [history, setHistory] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRisk, setFilterRisk] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = () => {
    setLoading(true);
    fetch('/api/history')
      .then((res) => res.json())
      .then((data) => setHistory(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.target.toLowerCase().includes(searchTerm.toLowerCase()) || (item.detectedBrand && item.detectedBrand.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesRisk = filterRisk === 'all' || item.riskLevel === filterRisk;
    return matchesSearch && matchesRisk;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Scan History & Audit Logs</h1>
          <p className="text-gray-400 text-sm mt-1">Audit log of all analyzed QR codes, submitted URLs, and extracted message content.</p>
        </div>
        <button
          onClick={fetchHistory}
          className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-gray-300 border border-gray-700 rounded-xl text-xs font-semibold flex items-center gap-2"
        >
          <RefreshCw className="w-3.5 h-3.5 text-cyan-400" /> Refresh Audit Logs
        </button>
      </div>

      {/* Filter and Search Controls */}
      <div className="glass-panel p-4 rounded-xl border border-gray-800 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by target domain, brand, or scan ID..."
            className="w-full bg-gray-950 border border-gray-800 rounded-xl py-2.5 pl-9 pr-4 text-xs font-mono text-gray-100 placeholder-gray-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-gray-300">
          <span>Filter Risk:</span>
          {['all', 'critical', 'high_risk', 'suspicious', 'safe'].map((risk) => (
            <button
              key={risk}
              onClick={() => setFilterRisk(risk)}
              className={`px-3 py-1.5 rounded-lg font-bold capitalize transition-all ${
                filterRisk === risk ? 'bg-cyan-500 text-black shadow-glow-cyan' : 'bg-gray-950 text-gray-400 hover:text-white border border-gray-800'
              }`}
            >
              {risk.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* History Table */}
      <div className="glass-panel rounded-2xl border border-gray-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-gray-950 text-gray-400 border-b border-gray-800">
              <tr>
                <th className="p-4">TIMESTAMP</th>
                <th className="p-4">INPUT TYPE</th>
                <th className="p-4">TARGET URL</th>
                <th className="p-4">BRAND TARGET</th>
                <th className="p-4">SAFETY SCORE</th>
                <th className="p-4">RISK STATUS</th>
                <th className="p-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">Loading history logs...</td>
                </tr>
              ) : filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">No scan history records matched your criteria.</td>
                </tr>
              ) : (
                filteredHistory.map((row: any) => (
                  <tr key={row.id} className="hover:bg-gray-900/60 transition-all">
                    <td className="p-4 text-gray-400">{new Date(row.createdAt).toLocaleString()}</td>
                    <td className="p-4 uppercase text-cyan-400 font-bold">{row.inputType}</td>
                    <td className="p-4 font-semibold text-gray-200 max-w-xs truncate">{row.target}</td>
                    <td className="p-4 text-amber-300 font-semibold">{row.detectedBrand || 'None'}</td>
                    <td className="p-4 font-bold text-white">{row.safetyScore} / 100</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded font-bold uppercase ${
                        row.riskLevel === 'critical' ? 'bg-red-950 text-red-400 border border-red-800' :
                        row.riskLevel === 'high_risk' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                        row.riskLevel === 'suspicious' ? 'bg-yellow-950 text-yellow-400 border border-yellow-800' :
                        'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      }`}>
                        {row.riskLevel}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <Link to={`/analysis/${row.id}`} className="px-3 py-1.5 bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-200 rounded">
                        Analysis
                      </Link>
                      <Link to={`/sandbox/${row.id}`} className="px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded">
                        Sandbox
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
