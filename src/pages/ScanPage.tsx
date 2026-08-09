import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import jsQR from 'jsqr';
import {
  QrCode,
  Link as LinkIcon,
  FileText,
  Camera,
  Upload,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Lock
} from 'lucide-react';

export const ScanPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'qr' | 'upload' | 'url' | 'text'>('url');

  // Input states
  const [urlInput, setUrlInput] = useState('');
  const [textInput, setTextInput] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [qrDecoded, setQrDecoded] = useState<string | null>(null);

  // Camera states
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameId = useRef<number | null>(null);

  // Scanning state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  // Handle Camera scanning
  useEffect(() => {
    if (activeTab === 'qr' && isCameraActive) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [activeTab, isCameraActive]);

  const startCamera = async () => {
    setCameraError(null);
    if (!window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      setCameraError(`Camera API is disabled by modern web browsers over HTTP network connections (http://${window.location.host}). Browsers require HTTPS or localhost for camera access. Please use the "Upload QR Image" tab or configure HTTPS.`);
      setIsCameraActive(false);
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera access (getUserMedia) is unavailable on this browser/connection. Please use the "Upload QR Image" tab.');
      setIsCameraActive(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        animFrameId.current = requestAnimationFrame(scanCameraFrame);
      }
    } catch (err: any) {
      console.warn('Camera access error:', err);
      setCameraError('Camera access denied or unavailable. Please grant camera permissions or switch to "Upload QR Image".');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
  };

  const scanCameraFrame = () => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code && code.data) {
          setQrDecoded(code.data);
          stopCamera();
          setIsCameraActive(false);
          handleAnalyze(code.data, 'qr');
          return;
        }
      }
    }
    animFrameId.current = requestAnimationFrame(scanCameraFrame);
  };

  // Handle File Upload QR decoding
  const handleFileUpload = (file: File) => {
    setSelectedFile(file);
    setScanError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, img.width, img.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code && code.data) {
            setQrDecoded(code.data);
          } else {
            setScanError('Could not decode QR code from the selected image. Please ensure the QR code is clearly visible.');
          }
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Run analysis API
  const handleAnalyze = async (inputContent?: string, type?: 'qr' | 'url' | 'text') => {
    const analysisType = type || activeTab;
    let contentToScan = inputContent;

    if (!contentToScan) {
      if (analysisType === 'url') contentToScan = urlInput;
      else if (analysisType === 'text') contentToScan = textInput;
      else if (analysisType === 'upload') contentToScan = qrDecoded || '';
    }

    if (!contentToScan || !contentToScan.trim()) {
      setScanError('Please enter a valid URL, scan a QR code, or paste text to analyze.');
      return;
    }

    setIsAnalyzing(true);
    setScanError(null);

    try {
      const endpoint = analysisType === 'qr' || analysisType === 'upload' ? '/api/scan/qr' : analysisType === 'text' ? '/api/scan/text' : '/api/scan/url';
      const body = analysisType === 'text' ? { text: contentToScan } : analysisType === 'qr' || analysisType === 'upload' ? { content: contentToScan } : { url: contentToScan };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        throw new Error('Analysis service returned an error');
      }

      const data = await response.json();
      navigate(`/analysis/${data.id}`);
    } catch (err: any) {
      setScanError(err.message || 'Failed to complete analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Demo Presets Loader
  const loadPreset = (presetName: 'paypal' | 'bitly' | 'google' | 'sms') => {
    setScanError(null);
    if (presetName === 'paypal') {
      setActiveTab('qr');
      setQrDecoded('https://paypa1-secure-auth.xyz/verify-login?ref=qr');
      handleAnalyze('quishing-demo-paypal', 'qr');
    } else if (presetName === 'bitly') {
      setActiveTab('url');
      setUrlInput('https://bit.ly/3xsec-login');
      handleAnalyze('shortened-phishing-demo', 'url');
    } else if (presetName === 'google') {
      setActiveTab('url');
      setUrlInput('https://google.com');
      handleAnalyze('https://google.com', 'url');
    } else if (presetName === 'sms') {
      setActiveTab('text');
      const sms = 'URGENT: Your Chase bank account has been locked due to unauthorized access. Restore access immediately at https://paypa1-secure-auth.xyz/verify-login';
      setTextInput(sms);
      handleAnalyze(sms, 'text');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 py-4">
      {/* Hero Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-semibold tracking-wide uppercase shadow-glow-cyan">
          <Sparkles className="w-3.5 h-3.5" /> Active Cybersecurity Firewall
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
          Don't scan blindly. <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Scan safely.</span>
        </h1>
        <p className="text-gray-400 text-lg">
          Protect yourself against malicious QR codes (Quishing), lookalike phishing domains, hidden URL redirects, and brand impersonation before touching your browser.
        </p>
      </div>

      {/* Demo Preset Launcher Bar */}
      <div className="glass-panel p-4 rounded-xl border border-gray-800 bg-gray-900/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-300 font-medium">
          <ShieldAlert className="w-4 h-4 text-cyan-400" />
          <span>Test Live Demonstration Presets:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => loadPreset('paypal')}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-950/60 text-red-300 border border-red-800/60 hover:bg-red-900/80 transition-all flex items-center gap-1.5"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-red-400" /> 🔴 PayPal Quishing QR (Critical)
          </button>
          <button
            onClick={() => loadPreset('bitly')}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-950/60 text-amber-300 border border-amber-800/60 hover:bg-amber-900/80 transition-all flex items-center gap-1.5"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> 🟠 Bitly Redirect Phishing (High)
          </button>
          <button
            onClick={() => loadPreset('sms')}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-950/60 text-amber-300 border border-amber-800/60 hover:bg-amber-900/80 transition-all flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-amber-400" /> 🟡 Phishing SMS Text
          </button>
          <button
            onClick={() => loadPreset('google')}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 hover:bg-emerald-900/80 transition-all flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 🟢 Google.com (Safe)
          </button>
        </div>
      </div>

      {/* Main Scanner Container */}
      <div className="glass-panel rounded-2xl border border-gray-800 p-6 md:p-8 space-y-6 shadow-2xl">
        {/* Input Selector Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-1.5 bg-gray-950/80 rounded-xl border border-gray-800">
          <button
            onClick={() => { setActiveTab('url'); setScanError(null); }}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'url' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/40 shadow-glow-cyan' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900'
            }`}
          >
            <LinkIcon className="w-4 h-4" /> Paste URL
          </button>
          <button
            onClick={() => { setActiveTab('qr'); setIsCameraActive(true); setScanError(null); }}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'qr' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/40 shadow-glow-cyan' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900'
            }`}
          >
            <Camera className="w-4 h-4" /> Camera Scan
          </button>
          <button
            onClick={() => { setActiveTab('upload'); setScanError(null); }}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'upload' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/40 shadow-glow-cyan' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900'
            }`}
          >
            <Upload className="w-4 h-4" /> Upload QR Image
          </button>
          <button
            onClick={() => { setActiveTab('text'); setScanError(null); }}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'text' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/40 shadow-glow-cyan' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900'
            }`}
          >
            <FileText className="w-4 h-4" /> Suspicious Text
          </button>
        </div>

        {/* Tab 1: Paste URL */}
        {activeTab === 'url' && (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-300">
              Enter target website URL or shortened link to inspect:
            </label>
            <div className="relative">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="e.g. https://bit.ly/3xsec-login or paypa1-secure-auth.xyz"
                className="w-full bg-gray-950/90 border border-gray-700 rounded-xl py-4 pl-4 pr-36 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 font-mono text-sm"
                onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
              />
              <button
                onClick={() => handleAnalyze()}
                disabled={isAnalyzing}
                className="absolute right-2 top-2 bottom-2 px-6 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold text-sm rounded-lg transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin text-black" /> : <>Analyze <ArrowRight className="w-4 h-4" /></>}
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Camera Scanner */}
        {activeTab === 'qr' && (
          <div className="space-y-4 text-center">
            <div className="relative max-w-md mx-auto aspect-square bg-gray-950 rounded-2xl border-2 border-dashed border-cyan-500/40 overflow-hidden flex items-center justify-center">
              {isCameraActive ? (
                <>
                  <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
                  <canvas ref={canvasRef} className="hidden" />
                  {/* Cyber Scanner Framing HUD */}
                  <div className="absolute inset-8 border-2 border-cyan-400/80 rounded-xl pointer-events-none">
                    <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-cyan-400"></div>
                    <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-cyan-400"></div>
                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-cyan-400"></div>
                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-cyan-400"></div>
                    <div className="w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent absolute animate-scan"></div>
                  </div>
                </>
              ) : (
                <div className="p-6 space-y-4">
                  <QrCode className="w-16 h-16 text-cyan-400 mx-auto animate-pulse-slow" />
                  <p className="text-gray-300 text-sm">Position QR code within camera view to scan instantly.</p>
                  <button
                    onClick={() => setIsCameraActive(true)}
                    className="px-6 py-2.5 bg-cyan-500 text-black font-bold rounded-lg hover:bg-cyan-400 transition-all text-sm"
                  >
                    Start Camera Stream
                  </button>
                </div>
              )}
            </div>
            {cameraError && (
              <div className="text-left bg-red-950/60 border border-red-800/80 p-4 rounded-xl space-y-2">
                <div className="flex items-start gap-2 text-red-300 text-xs leading-relaxed">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-red-200">Camera Unreachable Over HTTP Network:</span>
                    <p className="mt-1">{cameraError}</p>
                  </div>
                </div>
                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    onClick={() => { setCameraError(null); setActiveTab('upload'); }}
                    className="px-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-lg text-xs font-medium transition-all"
                  >
                    📁 Switch to "Upload QR Image" Tab
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Upload QR Image */}
        {activeTab === 'upload' && (
          <div className="space-y-4">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleFileUpload(e.dataTransfer.files[0]);
                }
              }}
              className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                dragActive ? 'border-cyan-400 bg-cyan-950/20' : 'border-gray-700 bg-gray-950/50 hover:border-gray-600'
              }`}
            >
              <input
                type="file"
                accept="image/*"
                className="hidden"
                id="qr-file-input"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
              />
              <label htmlFor="qr-file-input" className="cursor-pointer space-y-3 block">
                <Upload className="w-12 h-12 text-cyan-400 mx-auto" />
                <div className="text-gray-200 font-medium">
                  Drag and drop QR code image file here, or <span className="text-cyan-400 underline">browse file</span>
                </div>
                <p className="text-gray-500 text-xs">Supports PNG, JPG, JPEG, WebP images</p>
              </label>
            </div>

            {qrDecoded && (
              <div className="p-4 bg-gray-900 border border-cyan-500/30 rounded-xl space-y-3">
                <div className="text-xs text-cyan-400 font-mono">EXTRACTED QR CODE TARGET:</div>
                <div className="font-mono text-sm text-gray-200 break-all bg-gray-950 p-3 rounded-lg border border-gray-800">
                  {qrDecoded}
                </div>
                <button
                  onClick={() => handleAnalyze(qrDecoded, 'qr')}
                  disabled={isAnalyzing}
                  className="w-full py-3 bg-cyan-500 text-black font-bold rounded-lg hover:bg-cyan-400 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Run Phishing Firewall Analysis <ArrowRight className="w-4 h-4" /></>}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Suspicious Text */}
        {activeTab === 'text' && (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-300">
              Paste suspicious SMS message, phishing email text, or chat content:
            </label>
            <textarea
              rows={4}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="e.g. 'Your account has been suspended. Verify immediately: https://paypa1-secure-auth.xyz/login'"
              className="w-full bg-gray-950/90 border border-gray-700 rounded-xl p-4 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-sm font-mono"
            />
            <button
              onClick={() => handleAnalyze()}
              disabled={isAnalyzing}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin text-black" /> : <>Extract URLs & Analyze Threat Context <ArrowRight className="w-4 h-4" /></>}
            </button>
          </div>
        )}

        {/* Error notification */}
        {scanError && (
          <div className="p-4 bg-red-950/60 border border-red-800/80 rounded-xl flex items-center gap-3 text-red-300 text-sm">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
            <span>{scanError}</span>
          </div>
        )}
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-xl border border-gray-800 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="text-white font-bold">Active SSRF Firewall</h3>
          <p className="text-gray-400 text-xs leading-relaxed">
            Blocks scans targeting loopback addresses, internal subnets (10.x, 192.168.x), and cloud metadata endpoints before execution.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-xl border border-gray-800 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-950 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h3 className="text-white font-bold">Safe Sandbox Preview</h3>
          <p className="text-gray-400 text-xs leading-relaxed">
            Renders destination pages in an isolated static sandbox with scripts, navigation, forms, and malicious payloads stripped out.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-xl border border-gray-800 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-amber-950 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="text-white font-bold">Brand Impersonation Engine</h3>
          <p className="text-gray-400 text-xs leading-relaxed">
            Detects typosquatting, lookalike domains, sub-domain tricks, and brand spoofing targeting PayPal, Microsoft, Google, and banks.
          </p>
        </div>
      </div>
    </div>
  );
};
