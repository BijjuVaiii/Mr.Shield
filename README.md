# **Mr. Shield — Active QR & URL Phishing Firewall**

> **“Don’t scan blindly. Scan safely.”**

Mr. Shield is a commercial-grade cybersecurity platform that acts as an **active firewall between users and potentially malicious QR codes (Quishing), URLs, shortened links, phishing pages, and brand impersonation attacks**.

---

## 🛡 Features & Capabilities

1. **Active QR & URL Scanner (`/scan`)**:
   - Live Camera stream QR decoder with real-time HUD framing.
   - Drag & drop QR image file uploader (PNG, JPG, WebP).
   - Direct URL target analyzer with quick preset demonstrations.
   - Suspicious text input parser (SMS/Email text) with automatic URL extraction.

2. **Phishing & Scam Engine**:
   - **Active SSRF Protection**: Blocks target addresses resolving to localhost, loopback (`127.0.0.1`), private subnets (`10.x.x.x`, `172.16-31.x.x`, `192.168.x.x`), and cloud metadata services (`169.254.169.254`).
   - **Safe Redirect Tracer**: Resolves HTTP redirect chains up to 5 hops, recording latency, status codes, intermediate domains, and shorteners (`bit.ly`, `tinyurl`).
   - **Brand Impersonation Engine**: Extensible brand detection rules (PayPal, Microsoft, Google, Apple, Amazon, Netflix, Banks, Crypto exchanges) detecting typosquatting (`paypa1`), lookalike domains, and sub-domain spoofing.
   - **DOM Content Signal Analyzer**: Inspects password fields, credit card inputs, urgency keywords ("account suspended"), and form destinations.

3. **Safe Preview Sandbox (`/sandbox/:id`)**:
   - Provides a completely isolated, non-interactive static render of analyzed destination pages.
   - Neutralizes active JavaScript execution, form submissions, navigation links, and automatic file downloads.

4. **Safety Scorecard & Reasoning**:
   - Produces a 0–100 Safety Score (and Risk Level: `SAFE`, `SUSPICIOUS`, `HIGH RISK`, `CRITICAL`).
   - Categorized risk bar breakdown + explicit human-readable *"Why is this dangerous?"* bullet points.

5. **Instant Incident Report Generator (`/incidents`)**:
   - Generates official cybersecurity incident logs with Incident IDs, threat indicators, and mitigation action plans.
   - Supports Exporting JSON, Copying Markdown, and Printing PDF reports.

6. **Proactive Breach / Exposure Checker (`/exposure`)**:
   - Queries email addresses against database leak repositories to determine compromised credential categories.

7. **Security Dashboard & Scan History (`/dashboard` & `/history`)**:
   - Telemetry stats (Threats Blocked, URLs Scanned, QR Scanned, Critical Alerts, Brands Detected).
   - Real-time threat feed and full audit history.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+)
- npm

### Installation & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Launch development mode (Frontend Vite dev server + Backend Express server concurrently):
   ```bash
   npm run dev
   ```

3. Open your browser:
   - **Frontend UI**: [http://localhost:5173](http://localhost:5173)
   - **Backend API**: [http://localhost:3001](http://localhost:3001)

---

## 🔌 API Endpoints

- `POST /api/scan/qr` — Analyze decoded QR code input
- `POST /api/scan/url` — Analyze target URL
- `POST /api/scan/text` — Extract URLs from text & analyze context
- `GET /api/analysis/:id` — Get detailed analysis results
- `GET /api/sandbox/:id` — Get safe isolated HTML rendering
- `POST /api/analysis/:id/report` — Generate incident report
- `GET /api/incidents` — List incident reports
- `GET /api/incidents/:id` — Get single incident report
- `POST /api/exposure/check` — Email exposure lookup
- `GET /api/dashboard/stats` — Dashboard metrics & telemetry
- `GET /api/history` — Audit history log

---

## 📄 License
Commercial-grade cybersecurity prototype for Hackfest BIC.
