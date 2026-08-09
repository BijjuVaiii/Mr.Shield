import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ShieldAlert, ChevronRight, Clock, AlertTriangle, ArrowRight } from 'lucide-react';

export const IncidentsPage: React.FC = () => {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/incidents')
      .then((res) => res.json())
      .then((data) => setIncidents(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Incident Reports</h1>
          <p className="text-gray-400 text-sm mt-1">Official cybersecurity incident logs generated from high-risk threat analyses.</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400 font-mono">Loading incident logs...</div>
      ) : incidents.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl text-center space-y-4 border border-gray-800">
          <FileText className="w-12 h-12 text-gray-600 mx-auto" />
          <h2 className="text-lg font-bold text-white">No Incident Reports Generated Yet</h2>
          <p className="text-gray-400 text-sm">Run a threat analysis from the Scanner and click "Generate Incident Report".</p>
          <Link to="/scan" className="inline-block px-6 py-2.5 bg-cyan-500 text-black font-bold rounded-lg text-sm">
            Go to Scanner
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {incidents.map((inc: any) => (
            <div key={inc.id} className="glass-panel p-6 rounded-2xl border border-gray-800 hover:border-gray-700 transition-all flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2 max-w-xl">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-cyan-400 font-bold text-sm">{inc.incidentId}</span>
                  <span className={`px-2.5 py-0.5 rounded text-xs font-mono font-bold uppercase ${
                    inc.threatLevel === 'CRITICAL' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
                  }`}>
                    {inc.threatLevel}
                  </span>
                </div>
                <div className="text-white font-semibold text-base">{inc.threatType}</div>
                <div className="font-mono text-xs text-gray-400 truncate">Target: {inc.finalUrl}</div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right font-mono text-xs text-gray-400">
                  <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(inc.createdAt).toLocaleString()}</div>
                </div>
                <Link
                  to={`/incidents/${inc.incidentId}`}
                  className="px-4 py-2 bg-gray-900 text-white hover:bg-gray-800 border border-gray-700 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all"
                >
                  View Details <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
