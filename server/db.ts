import path from 'path';
import fs from 'fs';

const storePath = path.resolve(process.cwd(), 'mr_shield_store.json');

export interface ScanRecord {
  id: string;
  target: string;
  originalInput: string;
  inputType: 'qr' | 'url' | 'text';
  riskScore: number;
  safetyScore: number;
  riskLevel: 'safe' | 'suspicious' | 'high_risk' | 'critical';
  blocked: boolean;
  detectedBrand: string | null;
  findings: string; // JSON string
  redirectChain: string; // JSON string
  categoryScores: string; // JSON string
  explanations: string; // JSON string
  htmlPreview: string | null;
  createdAt: string;
}

export interface IncidentRecord {
  id: string;
  scanId: string;
  incidentId: string;
  threatLevel: string;
  safetyScore: number;
  submittedUrl: string;
  finalUrl: string;
  threatType: string;
  detectedBrand: string | null;
  indicators: string; // JSON string
  recommendations: string; // JSON string
  createdAt: string;
}

interface DataStore {
  scans: Record<string, ScanRecord>;
  incidents: Record<string, IncidentRecord>;
}

let memoryStore: DataStore = { scans: {}, incidents: {} };

function loadStore() {
  try {
    if (fs.existsSync(storePath)) {
      const data = fs.readFileSync(storePath, 'utf-8');
      memoryStore = JSON.parse(data);
    }
  } catch (err) {
    console.warn('[DB] Failed to load store file, initializing fresh store:', err);
  }
}

function persistStore() {
  try {
    fs.writeFileSync(storePath, JSON.stringify(memoryStore, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DB] Failed to persist store file:', err);
  }
}

loadStore();

export function getDb() {
  return memoryStore;
}

export async function saveScanRecord(scan: ScanRecord): Promise<void> {
  memoryStore.scans[scan.id] = scan;
  persistStore();
}

export async function getScanRecord(id: string): Promise<ScanRecord | null> {
  return memoryStore.scans[id] || null;
}

export async function getAllScanRecords(limit = 100): Promise<ScanRecord[]> {
  const array = Object.values(memoryStore.scans);
  array.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return array.slice(0, limit);
}

export async function saveIncidentRecord(incident: IncidentRecord): Promise<void> {
  memoryStore.incidents[incident.id] = incident;
  persistStore();
}

export async function getAllIncidents(): Promise<IncidentRecord[]> {
  const array = Object.values(memoryStore.incidents);
  array.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return array;
}

export async function getIncidentById(id: string): Promise<IncidentRecord | null> {
  if (memoryStore.incidents[id]) return memoryStore.incidents[id];
  return Object.values(memoryStore.incidents).find(inc => inc.incidentId === id) || null;
}
