import { Router, Request, Response } from 'express';
import { analyzeTarget } from '../services/phishingEngine.js';
import { createSanitizedSandboxHtml } from '../services/sandboxSanitizer.js';
import { checkEmailExposure } from '../services/breachService.js';
import {
  getScanRecord,
  getAllScanRecords,
  saveIncidentRecord,
  getAllIncidents,
  getIncidentById,
  IncidentRecord
} from '../db.js';

export const apiRouter = Router();

// Scan QR
apiRouter.post('/scan/qr', async (req: Request, res: Response) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'QR code content is required' });
    const result = await analyzeTarget(content, 'qr');
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to analyze QR code' });
  }
});

// Scan URL
apiRouter.post('/scan/url', async (req: Request, res: Response) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL target is required' });
    const result = await analyzeTarget(url, 'url');
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to analyze URL' });
  }
});

// Scan Suspicious Text
apiRouter.post('/scan/text', async (req: Request, res: Response) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Text content is required' });
    const result = await analyzeTarget(text, 'text');
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to analyze text' });
  }
});

// Get Analysis by ID
apiRouter.get('/analysis/:id', async (req: Request, res: Response) => {
  try {
    const scan = await getScanRecord(req.params.id);
    if (!scan) return res.status(404).json({ error: 'Scan record not found' });
    return res.json({
      id: scan.id,
      target: scan.target,
      originalInput: scan.originalInput,
      inputType: scan.inputType,
      riskScore: scan.riskScore,
      safetyScore: scan.safetyScore,
      riskLevel: scan.riskLevel,
      blocked: scan.blocked,
      detectedBrand: scan.detectedBrand,
      findings: JSON.parse(scan.findings || '[]'),
      redirectChain: JSON.parse(scan.redirectChain || '{}'),
      categoryScores: JSON.parse(scan.categoryScores || '{}'),
      explanations: JSON.parse(scan.explanations || '[]'),
      htmlPreview: scan.htmlPreview,
      createdAt: scan.createdAt
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to retrieve analysis' });
  }
});

// Get Safe Sandbox HTML Preview
apiRouter.get('/sandbox/:id', async (req: Request, res: Response) => {
  try {
    const scan = await getScanRecord(req.params.id);
    if (!scan) return res.status(404).send('Scan record not found');
    const rawHtml = scan.htmlPreview || '<div>No HTML content captured for this destination.</div>';
    const sandboxHtml = createSanitizedSandboxHtml(rawHtml, scan.target, scan.riskLevel);
    res.setHeader('Content-Type', 'text/html');
    return res.send(sandboxHtml);
  } catch (err: any) {
    return res.status(500).send('Failed to render sandbox preview');
  }
});

// Generate Incident Report
apiRouter.post('/analysis/:id/report', async (req: Request, res: Response) => {
  try {
    const scan = await getScanRecord(req.params.id);
    if (!scan) return res.status(404).json({ error: 'Scan record not found' });

    const incidentId = `INC-${Date.now().toString().substring(6)}-${Math.floor(Math.random()*1000)}`;
    const findingsList = JSON.parse(scan.findings || '[]');
    const redirectChain = JSON.parse(scan.redirectChain || '{}');

    const incidentRecord: IncidentRecord = {
      id: `inc_${scan.id}`,
      scanId: scan.id,
      incidentId,
      threatLevel: scan.riskLevel.toUpperCase(),
      safetyScore: scan.safetyScore,
      submittedUrl: scan.originalInput,
      finalUrl: scan.target,
      threatType: scan.detectedBrand ? `${scan.detectedBrand} Impersonation` : 'Phishing / Malicious Domain',
      detectedBrand: scan.detectedBrand,
      indicators: JSON.stringify(findingsList.map((f: any) => f.title)),
      recommendations: JSON.stringify([
        'Block domain at edge firewall & DNS resolver level',
        'Do not enter credentials or complete forms on destination domain',
        'Report QR code source location / sender to security operations',
        'Check internal email logs for similar lookalike domains'
      ]),
      createdAt: new Date().toISOString()
    };

    await saveIncidentRecord(incidentRecord);
    return res.json({
      ...incidentRecord,
      indicators: JSON.parse(incidentRecord.indicators),
      recommendations: JSON.parse(incidentRecord.recommendations)
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to generate incident report' });
  }
});

// Get Incidents List
apiRouter.get('/incidents', async (_req: Request, res: Response) => {
  try {
    const incidents = await getAllIncidents();
    const parsed = incidents.map(inc => ({
      ...inc,
      indicators: JSON.parse(inc.indicators || '[]'),
      recommendations: JSON.parse(inc.recommendations || '[]')
    }));
    return res.json(parsed);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve incidents' });
  }
});

// Get Incident Detail
apiRouter.get('/incidents/:id', async (req: Request, res: Response) => {
  try {
    const inc = await getIncidentById(req.params.id);
    if (!inc) return res.status(404).json({ error: 'Incident not found' });
    return res.json({
      ...inc,
      indicators: JSON.parse(inc.indicators || '[]'),
      recommendations: JSON.parse(inc.recommendations || '[]')
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve incident' });
  }
});

// Breach Exposure Checker
apiRouter.post('/exposure/check', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email address is required' });
    const result = await checkEmailExposure(email);
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to perform exposure check' });
  }
});

// History endpoint
apiRouter.get('/history', async (_req: Request, res: Response) => {
  try {
    const records = await getAllScanRecords(100);
    const parsed = records.map(r => ({
      ...r,
      findings: JSON.parse(r.findings || '[]'),
      categoryScores: JSON.parse(r.categoryScores || '{}')
    }));
    return res.json(parsed);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch scan history' });
  }
});

// Dashboard stats endpoint
apiRouter.get('/dashboard/stats', async (_req: Request, res: Response) => {
  try {
    const records = await getAllScanRecords(500);

    const totalScans = records.length;
    const threatsBlocked = records.filter(r => r.blocked).length;
    const qrScanned = records.filter(r => r.inputType === 'qr').length;
    const urlsScanned = records.filter(r => r.inputType === 'url').length;
    const criticalThreats = records.filter(r => r.riskLevel === 'critical').length;
    const brandsCount = new Set(records.map(r => r.detectedBrand).filter(Boolean)).size;

    const distribution = {
      safe: records.filter(r => r.riskLevel === 'safe').length,
      suspicious: records.filter(r => r.riskLevel === 'suspicious').length,
      high_risk: records.filter(r => r.riskLevel === 'high_risk').length,
      critical: records.filter(r => r.riskLevel === 'critical').length
    };

    const recentScans = records.slice(0, 10).map(r => ({
      id: r.id,
      target: r.target,
      type: r.inputType,
      riskLevel: r.riskLevel,
      safetyScore: r.safetyScore,
      blocked: r.blocked,
      brand: r.detectedBrand,
      createdAt: r.createdAt
    }));

    return res.json({
      metrics: {
        threatsBlocked,
        urlsScanned,
        qrScanned,
        criticalThreats,
        brandsDetected: brandsCount,
        totalScans
      },
      distribution,
      recentScans
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to compute dashboard stats' });
  }
});
