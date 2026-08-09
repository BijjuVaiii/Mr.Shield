import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldAlert, Lock, ArrowLeft, Code, Eye, AlertTriangle, ExternalLink } from 'lucide-react';

export const SandboxPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [analysis, setAnalysis] = useState<any | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'source'>('preview');

  useEffect(() => {
    if (id) {
      fetch(`/api/analysis/${id}`)
        .then((res) => res.json())
        .then((data) => setAnalysis(data))
        .catch((err) => console.error(err));
    }
  }, [id]);

  if (!id) return <div>Invalid Sandbox ID</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6 py-4">
      {/* Top Header Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to={`/analysis/${id}`}
          className="inline-flex items-center gap-2 text-sm text-cyan-400 font-medium hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Analysis Report
        </Link>
        
        <div className="flex items-center gap-2 bg-gray-950 p-1 rounded-xl border border-gray-800">
          <button
            onClick={() => setViewMode('preview')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === 'preview' ? 'bg-cyan-500 text-black shadow-glow-cyan' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Isolated Rendered View
          </button>
          <button
            onClick={() => setViewMode('source')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === 'source' ? 'bg-cyan-500 text-black shadow-glow-cyan' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Code className="w-3.5 h-3.5" /> Sanitized HTML Source
          </button>
        </div>
      </div>

      {/* Warning Notice Banner */}
      <div className="glass-panel p-4 rounded-xl border border-amber-900/60 bg-amber-950/20 flex flex-wrap items-center justify-between gap-3 text-amber-300 text-xs">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>SAFE SANDBOX ENVIRONMENT:</strong> Active scripts, form submission endpoints, and auto-download payloads are completely stripped.
          </span>
        </div>
        <div className="font-mono text-gray-400 break-all">
          Destination: <span className="text-cyan-300">{analysis?.target || 'Loading...'}</span>
        </div>
      </div>

      {/* Main Sandbox Frame Container */}
      <div className="glass-panel rounded-2xl border border-gray-800 overflow-hidden shadow-2xl min-h-[600px] flex flex-col">
        {/* Sandbox Window Toolbar */}
        <div className="bg-gray-950 px-4 py-3 border-b border-gray-800 flex items-center justify-between font-mono text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
            <span className="text-gray-400 ml-2">mr-shield-sandbox-v1.0.iso</span>
          </div>
          <div className="px-3 py-1 bg-red-950 text-red-400 border border-red-800 rounded font-bold uppercase">
            Isolated Sandbox Mode (Read-Only)
          </div>
        </div>

        {/* View content */}
        {viewMode === 'preview' ? (
          <iframe
            src={`/api/sandbox/${id}`}
            title="Safe Preview Sandbox"
            className="w-full h-[650px] border-none bg-gray-950"
            sandbox="allow-same-origin"
          />
        ) : (
          <div className="p-6 bg-gray-950 font-mono text-xs text-gray-300 overflow-auto h-[650px]">
            <pre className="whitespace-pre-wrap break-all">
              {analysis?.htmlPreview || '// No HTML preview captured for this destination.'}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
