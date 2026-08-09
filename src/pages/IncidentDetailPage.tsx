import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FileText, Download, Copy, Printer, Check, ShieldAlert, ArrowLeft, Clock } from 'lucide-react';

export const IncidentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [incident, setIncident] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (id) {
      fetch(`/api/incidents/${id}`)
        .then((res) => res.json())
        .then((data) => setIncident(data))
        .catch((err) => console.error(err));
    }
  }, [id]);

  const exportJson = () => {
    if (!incident) return;
    const blob = new Blob([JSON.stringify(incident, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Incident_Report_${incident.incidentId}.json`;
    a.click();
  };

  const printReport = () => {
    window.print();
  };

  const copyMarkdown = () => {
    if (!incident) return;
    const md = `
# CYBERSECURITY INCIDENT REPORT — ${incident.incidentId}

**Timestamp:** ${new Date(incident.createdAt).toUTCString()}
**Threat Level:** ${incident.threatLevel}
**Safety Score:** ${incident.safetyScore}/100
**Submitted Target:** ${incident.submittedUrl}
**Final Destination:** ${incident.finalUrl}
**Threat Category:** ${incident.threatType}
**Impersonated Brand:** ${incident.detectedBrand || 'None'}

## DETECTED THREAT INDICATORS
${incident.indicators.map((ind: string) => `- ${ind}`).join('\n')}

## RECOMMENDED MITIGATION ACTIONS
${incident.recommendations.map((rec: string) => `- ${rec}`).join('\n')}
    `;
    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!incident) return <div className="text-center py-12 text-gray-400 font-mono">Loading incident detail...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link to="/incidents" className="inline-flex items-center gap-2 text-sm text-cyan-400 font-medium hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Incidents Log
        </Link>
        <div className="flex items-center gap-2">
          <button onClick={exportJson} className="px-3.5 py-2 bg-gray-900 text-white hover:bg-gray-800 border border-gray-700 rounded-xl text-xs font-semibold flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5 text-cyan-400" /> Export JSON
          </button>
          <button onClick={copyMarkdown} className="px-3.5 py-2 bg-gray-900 text-white hover:bg-gray-800 border border-gray-700 rounded-xl text-xs font-semibold flex items-center gap-1.5">
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />} Copy Markdown
          </button>
          <button onClick={printReport} className="px-3.5 py-2 bg-cyan-500 text-black hover:bg-cyan-400 font-bold rounded-xl text-xs flex items-center gap-1.5">
            <Printer className="w-3.5 h-3.5" /> Print PDF Report
          </button>
        </div>
      </div>

      {/* Official Cybersecurity Document Layout */}
      <div className="glass-panel p-8 md:p-10 rounded-2xl border border-gray-800 space-y-8 bg-gray-950/90 text-gray-100 font-sans shadow-2xl">
        {/* Document Header */}
        <div className="border-b border-gray-800 pb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-widest">MR. SHIELD FIREWALL — INCIDENT REPORT</div>
            <h1 className="text-3xl font-extrabold text-white mt-1">{incident.incidentId}</h1>
            <p className="text-gray-400 text-xs mt-1 font-mono flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-gray-500" /> Generated on {new Date(incident.createdAt).toUTCString()}
            </p>
          </div>
          <div className="text-right">
            <span className={`px-4 py-1.5 rounded-lg font-mono font-extrabold text-sm border inline-block ${
              incident.threatLevel === 'CRITICAL' ? 'bg-red-950 text-red-400 border-red-800' : 'bg-amber-950 text-amber-400 border-amber-800'
            }`}>
              {incident.threatLevel} THREAT
            </span>
            <div className="text-xs font-mono text-gray-400 mt-2">Safety Score: {incident.safetyScore}/100</div>
          </div>
        </div>

        {/* Metadata Table Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 bg-gray-900 rounded-xl border border-gray-800 space-y-1">
            <div className="text-gray-500 uppercase">Submitted Input</div>
            <div className="text-white break-all font-semibold">{incident.submittedUrl}</div>
          </div>
          <div className="p-4 bg-gray-900 rounded-xl border border-gray-800 space-y-1">
            <div className="text-gray-500 uppercase">Final Destination Host</div>
            <div className="text-cyan-300 break-all font-semibold">{incident.finalUrl}</div>
          </div>
          <div className="p-4 bg-gray-900 rounded-xl border border-gray-800 space-y-1">
            <div className="text-gray-500 uppercase">Detected Threat Vector</div>
            <div className="text-white font-semibold">{incident.threatType}</div>
          </div>
          <div className="p-4 bg-gray-900 rounded-xl border border-gray-800 space-y-1">
            <div className="text-gray-500 uppercase">Impersonated Brand Target</div>
            <div className="text-amber-300 font-semibold">{incident.detectedBrand || 'N/A (Generic Phishing)'}</div>
          </div>
        </div>

        {/* Detected Indicators */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider text-red-400">
            Detected Threat Indicators Checklist
          </h3>
          <div className="space-y-2">
            {incident.indicators.map((ind: string, idx: number) => (
              <div key={idx} className="p-3 bg-red-950/30 border border-red-900/40 rounded-lg text-xs font-mono text-red-200 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
                <span>{ind}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Actions */}
        <div className="space-y-3 border-t border-gray-800 pt-6">
          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider text-emerald-400">
            Recommended Security Mitigation Steps
          </h3>
          <ul className="space-y-2 text-xs text-gray-300">
            {incident.recommendations.map((rec: string, idx: number) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
