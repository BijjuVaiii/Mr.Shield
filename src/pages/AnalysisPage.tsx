import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Eye,
  FileCheck,
  Share2,
  Copy,
  Check,
  CornerDownRight,
  Clock,
  ExternalLink,
  ChevronRight,
  Loader2
} from 'lucide-react';

export const AnalysisPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  useEffect(() => {
    if (id) fetchAnalysis();
  }, [id]);

  const fetchAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/analysis/${id}`);
      if (!res.ok) throw new Error('Analysis record not found');
      const data = await res.json();
      setAnalysis(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load analysis results');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!id) return;
    setIsGeneratingReport(true);
    try {
      const res = await fetch(`/api/analysis/${id}/report`, { method: 'POST' });
      if (res.ok) {
        const report = await res.json();
        navigate(`/incidents/${report.incidentId}`);
      }
    } catch (err) {
      console.error('Failed to generate incident report:', err);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const copyAnalysisJson = () => {
    if (analysis) {
      navigator.clipboard.writeText(JSON.stringify(analysis, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
        <p className="text-gray-400 text-sm font-mono">Running Deep Threat Analysis & Redirect Verification...</p>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-red-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Analysis Not Found</h2>
        <p className="text-gray-400 text-sm">{error || 'The requested scan ID could not be retrieved.'}</p>
        <Link to="/scan" className="inline-block px-6 py-2.5 bg-cyan-500 text-black font-bold rounded-lg text-sm">
          Return to Scanner
        </Link>
      </div>
    );
  }

  const { safetyScore, riskScore, riskLevel, blocked, detectedBrand, findings, redirectChain, categoryScores, explanations, target, originalInput } = analysis;

  const riskBadgeColor =
    riskLevel === 'critical' ? 'bg-red-500/20 text-red-400 border-red-500/40' :
    riskLevel === 'high_risk' ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' :
    riskLevel === 'suspicious' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40' :
    'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';

  const riskTitle =
    riskLevel === 'critical' ? 'CRITICAL THREAT' :
    riskLevel === 'high_risk' ? 'HIGH RISK' :
    riskLevel === 'suspicious' ? 'SUSPICIOUS' :
    'SAFE DESTINATION';

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-4">
      {/* Top Banner Alert */}
      <div className={`glass-panel p-6 rounded-2xl border ${riskBadgeColor} flex flex-wrap items-center justify-between gap-4`}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${riskLevel === 'safe' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'}`}>
            {riskLevel === 'safe' ? <ShieldCheck className="w-7 h-7" /> : <ShieldAlert className="w-7 h-7" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border ${riskBadgeColor}`}>
                {riskTitle}
              </span>
              {blocked && <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-red-950 text-red-300 border border-red-800">AUTOMATICALLY BLOCKED</span>}
            </div>
            <h1 className="text-xl font-bold text-white mt-1 break-all">
              {target}
            </h1>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={`/sandbox/${id}`}
            className="px-4 py-2.5 bg-cyan-500 text-black font-bold rounded-xl text-sm hover:bg-cyan-400 transition-all flex items-center gap-2 shadow-glow-cyan"
          >
            <Eye className="w-4 h-4" /> Open Safe Sandbox
          </Link>
          <button
            onClick={handleGenerateReport}
            disabled={isGeneratingReport}
            className="px-4 py-2.5 bg-gray-900 text-white font-semibold border border-gray-700 rounded-xl text-sm hover:bg-gray-800 transition-all flex items-center gap-2"
          >
            {isGeneratingReport ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCheck className="w-4 h-4 text-emerald-400" />} Incident Report
          </button>
          <button
            onClick={copyAnalysisJson}
            className="px-3 py-2.5 bg-gray-950 text-gray-400 border border-gray-800 rounded-xl text-sm hover:text-white transition-all"
            title="Copy Raw Analysis JSON"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Grid: Score Dial & Category Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Score Dial Card */}
        <div className="glass-panel p-6 rounded-2xl border border-gray-800 text-center space-y-4 flex flex-col justify-center items-center">
          <div className="text-xs font-mono text-gray-400 uppercase tracking-wider">SAFETY SCORECARD</div>
          
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-gray-800"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={safetyScore >= 80 ? 'text-emerald-400' : safetyScore >= 60 ? 'text-yellow-400' : safetyScore >= 30 ? 'text-amber-400' : 'text-red-400'}
                strokeDasharray={`${safetyScore}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-extrabold text-white font-mono">{safetyScore}</span>
              <span className="text-xs text-gray-400 font-mono">/ 100 SAFE</span>
            </div>
          </div>

          <div className="text-sm font-medium text-gray-300">
            Risk Score: <span className="font-mono text-red-400 font-bold">{riskScore} / 100</span>
          </div>
          {detectedBrand && (
            <div className="px-3 py-1 bg-gray-900 border border-gray-700 rounded-lg text-xs font-mono text-cyan-300">
              Impersonated Brand: <strong className="text-white">{detectedBrand}</strong>
            </div>
          )}
        </div>

        {/* Category Breakdown Bars */}
        <div className="md:col-span-2 glass-panel p-6 rounded-2xl border border-gray-800 space-y-4">
          <h2 className="text-white font-bold text-base flex items-center gap-2">
            Risk Factor Category Breakdown
          </h2>

          <div className="space-y-3">
            {[
              { label: 'Domain Reputation', score: categoryScores?.domainReputation || 0 },
              { label: 'URL Structure', score: categoryScores?.urlStructure || 0 },
              { label: 'Redirect Chain', score: categoryScores?.redirectChain || 0 },
              { label: 'Brand Impersonation', score: categoryScores?.brandImpersonation || 0 },
              { label: 'Page Content Signals', score: categoryScores?.pageContent || 0 },
              { label: 'Credential Harvesting', score: categoryScores?.credentialCollection || 0 },
            ].map((cat, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-gray-300">{cat.label}</span>
                  <span className="font-mono text-gray-400">{cat.score} / 100 risk</span>
                </div>
                <div className="w-full bg-gray-950 rounded-full h-2 overflow-hidden border border-gray-800">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      cat.score > 70 ? 'bg-red-500' : cat.score > 40 ? 'bg-amber-500' : cat.score > 20 ? 'bg-yellow-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, cat.score)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Why is this dangerous? Reasoning Section */}
      <div className="glass-panel p-6 rounded-2xl border border-red-900/40 bg-red-950/20 space-y-4">
        <h2 className="text-red-400 font-bold text-lg flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-400" /> Why is this dangerous?
        </h2>
        <ul className="space-y-2">
          {explanations.map((exp: string, idx: number) => (
            <li key={idx} className="flex items-start gap-3 text-sm text-gray-200">
              <span className="w-5 h-5 rounded-full bg-red-900/50 border border-red-700/60 text-red-300 font-mono text-xs flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{exp}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Redirect Chain Visualization */}
      <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-4">
        <h2 className="text-white font-bold text-base flex items-center gap-2">
          <CornerDownRight className="w-5 h-5 text-cyan-400" /> Redirect Chain Trace ({redirectChain?.totalRedirects || 0} Hops)
        </h2>

        <div className="space-y-3">
          {redirectChain?.hops?.map((hop: any, idx: number) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border font-mono text-xs flex flex-wrap items-center justify-between gap-3 ${
                hop.isSuspicious ? 'bg-red-950/40 border-red-800 text-red-200' : hop.isShortener ? 'bg-amber-950/40 border-amber-800 text-amber-200' : 'bg-gray-950 border-gray-800 text-gray-300'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="px-2.5 py-1 bg-gray-900 rounded font-bold text-gray-400 shrink-0">
                  Hop #{hop.step}
                </span>
                <span className="truncate font-semibold text-white">{hop.url}</span>
              </div>
              <div className="flex items-center gap-3 text-xs shrink-0">
                {hop.statusCode && <span className="px-2 py-0.5 bg-gray-900 border border-gray-700 rounded text-gray-300">HTTP {hop.statusCode}</span>}
                {hop.latencyMs && <span className="text-gray-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {hop.latencyMs}ms</span>}
                {hop.isShortener && <span className="px-2 py-0.5 bg-amber-900/60 text-amber-300 rounded font-bold">SHORTENER</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Findings Details List */}
      <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-4">
        <h2 className="text-white font-bold text-base">Detailed Detection Findings</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {findings.map((f: any, idx: number) => (
            <div key={idx} className="p-4 bg-gray-950 rounded-xl border border-gray-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">{f.title}</span>
                <span className={`px-2 py-0.5 rounded text-xs font-mono uppercase font-bold ${
                  f.severity === 'critical' ? 'bg-red-950 text-red-400 border border-red-800' :
                  f.severity === 'high' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                  'bg-yellow-950 text-yellow-400 border border-yellow-800'
                }`}>
                  {f.severity}
                </span>
              </div>
              <p className="text-gray-400 text-xs leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
