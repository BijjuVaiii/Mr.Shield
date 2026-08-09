

# **Active QR & URL Phishing Firewall**

The goal is to create a demonstrable cybersecurity product that acts as an **active firewall between a user and potentially malicious QR codes, URLs, shortened links, phishing pages, and impersonation attacks**.

This is not merely a URL checker. The application should:

1. Accept a QR code, URL, or suspicious text.
2. Extract and normalize the target.
3. Follow redirects safely.
4. Analyze phishing indicators.
5. Detect suspicious domains and brand impersonation.
6. Analyze page/content signals.
7. Translate/explain suspicious content when necessary.
8. Generate a **Safety Score**.
9. Provide a **safe sandbox preview** instead of directly exposing the user to the destination.
10. Clearly explain *why* something is dangerous.
11. Generate an incident report.
12. Provide a proactive breach/exposure check.
13. Maintain an audit/history dashboard.

The product should feel like a **real cybersecurity platform**, not a school-project dashboard.

---

# 1. CORE PRODUCT FLOW

Implement the following pipeline:

```text
USER INPUT
   │
   ├── QR CODE
   ├── URL
   └── SUSPICIOUS TEXT
          │
          ▼
┌───────────────────────────────┐
│ F1 — ACTIVE QR SCANNER        │
│ QR extraction + URL detection │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│ F2 — PHISHING & SCAM ENGINE   │
│ URL + redirect + text analysis│
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│ TRANSLATION & CONTEXT LAYER   │
│ Language + intent + context   │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│ F3 — SAFE PREVIEW SANDBOX     │
│ Isolated/non-interactive view │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│ SAFETY SCORECARD              │
│ Risk score + red flags        │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│ PROACTIVE SECURITY LAYER      │
│ F4 Incident Report Generator  │
│ F5 Breach Exposure Checker    │
└───────────────────────────────┘
```

---

# 2. F1 — ACTIVE QR SCANNER

Create a prominent scanner interface.

Users should be able to:

### Option A — Scan QR

* Open device camera where supported.
* Scan QR code.
* Extract encoded content.
* Detect whether it contains:

  * URL
  * payment URL
  * shortened URL
  * suspicious text
  * plain text
  * other encoded data

### Option B — Upload QR

Allow:

```text
Upload QR Image
```

Support PNG/JPG/WebP.

### Option C — Paste URL

Provide:

```text
Paste suspicious URL
[ Analyze URL ]
```

### Option D — Paste suspicious text

Example:

```text
"Your account has been suspended.
Verify immediately:
https://example.com/login"
```

The engine should extract URLs from the text automatically.

---

# 3. F2 — PHISHING & SCAM ENGINE

Create a modular threat-analysis engine.

It should analyze:

### URL-level indicators

* HTTPS availability
* Domain age if API data is available
* Suspicious TLD
* Excessive subdomains
* IP-address URLs
* URL shortening
* Long URLs
* Obfuscated parameters
* Unicode/homograph characters
* Suspicious redirects
* Known malicious-domain intelligence when an API is available
* Suspicious query parameters
* Login/payment keywords
* Typosquatting

Example:

```text
paypal.com
```

versus:

```text
paypa1-secure-login.example.com
```

The engine should identify potential impersonation.

---

# 4. REDIRECT ANALYSIS

Never blindly send the user's browser directly to an unknown destination.

Create a backend analysis flow:

```text
Submitted URL
      ↓
Normalize URL
      ↓
Resolve redirect chain
      ↓
Capture each hop
      ↓
Analyze domains
      ↓
Analyze final destination
      ↓
Generate risk findings
```

Display the redirect chain visually:

```text
URL Submitted
     ↓
bit.ly/xxxxx
     ↓
tracking.example.com
     ↓
secure-paypal-login.example.com
     ↓
FINAL DESTINATION
```

Highlight suspicious hops.

---

# 5. PHISHING / CONTENT ANALYSIS

If the destination can be safely fetched, inspect the page without allowing active interaction.

Analyze signals such as:

* Login forms
* Password fields
* Credit-card fields
* OTP requests
* Urgency language
* Account suspension language
* Payment requests
* Fake security warnings
* Brand names
* Suspicious external resources
* Form submission destination
* Mismatch between displayed brand and actual domain

Do **not** submit credentials or interact with forms.

The sandbox must be read-only.

---

# 6. BRAND IMPERSONATION ENGINE

Create a brand detection layer.

Detect commonly impersonated brands such as:

```text
PayPal
Google
Microsoft
Apple
Amazon
Netflix
Facebook
Instagram
Banking brands
Crypto exchanges
Government services
```

Do not hard-code the UI around these brands. Make the brand database/configuration extensible.

Example result:

```text
⚠ BRAND IMPERSONATION DETECTED

The page appears to imitate:
Microsoft

Detected indicators:
✓ Microsoft logo/name
✓ Login form
✓ Password collection
✗ Domain does not belong to Microsoft

Risk:
CRITICAL
```

---


# 7. F3 — SAFE PREVIEW SANDBOX

This is one of the most important features.

After analysis, **do not simply iframe an arbitrary malicious page into the main application**.

Create a safe, isolated preview experience.

The preview should:

* Be read-only
* Disable forms
* Disable navigation
* Prevent credential submission
* Prevent downloads
* Prevent arbitrary scripts from affecting the main application
* Display a warning banner
* Clearly show the analyzed URL
* Show suspicious elements detected by the scanner

Example:

```text
┌──────────────────────────────────────┐
│ 🛡 SAFE SANDBOX PREVIEW              │
│                                      │
│ This page has NOT been opened        │
│ directly in your browser.            │
│                                      │
│ ⚠ Password collection detected       │
│ ⚠ Brand impersonation detected      │
│ ⚠ Suspicious domain detected        │
│                                      │
│       [ Continue at your own risk ]  │
└──────────────────────────────────────┘
```

For the MVP, prioritize **safe static rendering / sanitized HTML analysis** rather than providing a fully functional browser.

---

# 8. SAFETY SCORECARD

Every analysis must produce a clear score.

Use:

```text
0 ─────────────────────── 100
SAFE                     CRITICAL
```

Example:

```text
SAFETY SCORE

23 / 100

CRITICAL RISK
```

Break the score into categories:

```text
Domain Reputation       ██████████  90/100 risk
URL Structure           ████████    80/100 risk
Redirect Chain          █████████   85/100 risk
Brand Impersonation     ██████████  95/100 risk
Page Content            █████████   88/100 risk
Credential Collection   ██████████  97/100 risk
```

Then provide:

### Why is this dangerous?

```text
1. Domain appears to imitate Microsoft.
2. Page contains a password field.
3. Final URL differs significantly from the displayed brand.
4. URL arrived through a shortened redirect.
5. Page uses urgency-based language.
```

This explanation is extremely important.

---

# 10. RISK LEVELS

Use four levels:

### 🟢 SAFE

Score:

```text
80–100
```

### 🟡 SUSPICIOUS

Score:

```text
60–79
```

### 🟠 HIGH RISK

Score:

```text
30–59
```

### 🔴 CRITICAL

Score:

```text
0–29
```

Make the thresholds configurable.

---

# 11. F4 — INSTANT INCIDENT REPORT GENERATOR

After every suspicious analysis, provide:

```text
[ Generate Incident Report ]
```

Generate a professional cybersecurity report containing:

### Incident Information

```text
Incident ID
Timestamp
Threat Level
Safety Score
Submitted URL
Final URL
```

### Detection Summary

```text
Threat Type
Detected Brand
Attack Vector
Redirect Chain
```

### Indicators

List every detected indicator.

Example:

```text
✓ Suspicious domain
✓ Brand impersonation
✓ Credential harvesting
✓ Redirect chain
✓ Urgency language
✓ Login form
```

### Recommended Actions

```text
Do not enter credentials
Do not make payment
Do not download files
Report the QR code
Block the domain
```

Allow:

```text
Download PDF
Download JSON
Copy Report
```

---

# 12. F5 — BREACH / EXPOSURE CHECKER

Add a proactive security section.

Users can enter:

```text
Email address
```

and receive an exposure status.

Architecture must use an external breach-intelligence API when configured.

Do not store sensitive information unnecessarily.

Example:

```text
EXPOSURE CHECK

example@email.com

Status:
⚠ FOUND IN 3 KNOWN BREACHES

Exposed categories:

Email
Username
Password hash
```

Do not display plaintext passwords or sensitive leaked data.

If no external API is configured, provide a clearly labeled demo/mock mode.

---

# 13. DASHBOARD

Create a professional security dashboard.

Top-level metrics:

```text
Threats Blocked       127
URLs Scanned          483
QR Codes Scanned      219
Critical Threats       18
Brands Detected        34
```

Main sections:

```text
Recent Scans
Threat Distribution
Top Impersonated Brands
Recent Incidents
```

Example table:

| Time  | Target          | Type | Risk     | Action  |
| ----- | --------------- | ---- | -------- | ------- |
| 10:31 | paypa1-login... | QR   | Critical | Blocked |
| 10:28 | google.com      | URL  | Safe     | Allowed |
| 10:24 | bit.ly/...      | URL  | High     | Blocked |

---

# 15. UI/UX DESIGN

Design the application like a modern cybersecurity product.

Use:

* Dark security-themed interface
* Clean typography
* Strong visual hierarchy
* Responsive layout
* Mobile-first scanner
* Desktop dashboard
* Cards
* Risk badges
* Charts
* Animated scan states
* Clear green/yellow/orange/red risk states

Do not make it visually overloaded.

The primary action should always be obvious:

```text
SCAN QR
```

or

```text
ANALYZE URL
```

---

# 16. MAIN PAGES

Create these pages/routes:

```text
/
    Landing / Scanner

/dashboard
    Security dashboard

/scan
    QR + URL scanner

/analysis/:id
    Detailed threat analysis

/sandbox/:id
    Safe preview

/incidents
    Incident reports

/incidents/:id
    Individual incident

/exposure
    Breach exposure checker

/history
    Scan history

/settings
    Configuration
```

---

# 17. TECHNICAL ARCHITECTURE

Use a clean modular architecture.

Preferred stack:

### Frontend

```text
React
TypeScript
Tailwind CSS
Modern component library
```

### Backend

Use a lightweight API backend appropriate to the environment, preferably:

```text
Node.js
TypeScript
Fastify or Express
```

### Database

Use:

```text
SQLite
```

for the MVP unless the environment already provides another database.

Design the database layer so it can later migrate to PostgreSQL.

---

# 18. BACKEND API

Create APIs such as:

```http
POST /api/scan/qr
POST /api/scan/url
POST /api/scan/text

GET /api/analysis/:id

POST /api/analysis/:id/report

GET /api/history

GET /api/incidents

GET /api/incidents/:id

POST /api/exposure/check

GET /api/dashboard/stats
```

Example scan response:

```json
{
  "id": "scan_123",
  "target": "https://example.com",
  "riskScore": 18,
  "riskLevel": "critical",
  "blocked": true,
  "findings": [
    {
      "type": "brand_impersonation",
      "severity": "critical",
      "title": "Possible Microsoft impersonation"
    }
  ],
  "redirectChain": [],
  "detectedLanguage": "en"
}
```

---

# 19. SECURITY REQUIREMENTS

Treat security as a first-class feature.

### SSRF protection

Because the backend analyzes URLs, protect against:

* localhost
* private IP addresses
* internal network addresses
* cloud metadata endpoints
* loopback
* arbitrary internal services

Implement URL validation and network restrictions.

### Redirect limits

Set a maximum redirect depth.

Example:

```text
MAX_REDIRECTS = 5
```

### Request limits

Prevent abuse with:

* request timeout
* response size limit
* rate limiting
* maximum HTML size
* maximum URL length

### HTML sanitization

Never render arbitrary fetched HTML directly.

Sanitize all content before previewing.

### Secrets

Never hard-code API keys.

Use:

```text
.env
```

and provide:

```text
.env.example
```

---

# 22. ANALYSIS ENGINE

Make the scoring engine modular.

For example:

```text
URL reputation              +20 risk
Suspicious TLD              +10
URL obfuscation              +10
Redirect chain               +10
Brand mismatch               +20
Credential form              +20
Urgency language             +5
Known malicious domain       +30
```

Do not allow the score to exceed 100.

Then:

```text
riskScore = min(totalRisk, 100)

safetyScore = 100 - riskScore
```

Keep this scoring configuration in one place so it can easily be changed.

---

# 24. ERROR HANDLING

The UI must gracefully handle:

```text
Invalid QR
Invalid URL
Timeout
Redirect loop
Unavailable domain
Blocked request
External API failure
Translation failure
Breach API failure
Malformed page
```

Never show raw stack traces to users.

Provide useful messages such as:

```text
Unable to safely inspect this destination.

The domain did not respond within the security timeout.
```

---


# 26. TESTING

Implement tests for:

### URL parser

```text
valid URL
invalid URL
encoded URL
IP URL
unicode domain
short URL
```

### Risk engine

Verify:

```text
safe → low risk
lookalike domain → high risk
credential harvesting → critical
```

### Redirect engine

Test:

```text
0 redirects
1 redirect
5 redirects
redirect loop
timeout
```

### QR parser

Test valid and invalid QR inputs.

### Security

Test SSRF protections against:

```text
localhost
127.0.0.1
10.x.x.x
172.16.x.x
192.168.x.x
cloud metadata addresses
```

---


README should explain:

```text
What the project does
Architecture
How to install
How to run
Environment variables
Demo mode
Security architecture
API endpoints
Testing
Limitations
Future roadmap
```

The application must run with a simple:

```bash
npm install
npm run dev
```

or the equivalent appropriate to the chosen stack.

---



# 31. FINAL INSTRUCTION TO THE CODING AGENT

**Do not stop at generating a plan or mockup. Build the actual working application.**

Start by inspecting the existing repository and determining what is already available.

Before adding dependencies, check the existing package configuration.

Prefer simple, reliable implementations over unnecessary complexity.

If a real external security API is unavailable, create a provider abstraction and a convincing deterministic mock implementation so the entire application remains functional.

Prioritize:

1. **Working functionality**
2. **Security**
3. **Demo reliability**
4. **Clear UX**
5. **Professional visual polish**

Do not create fake buttons that do nothing.

Every major button shown in the UI should perform a real action or clearly indicate that it is a demo capability.

At the end, run the application, test the major flows, fix runtime errors, and ensure the **Safe QR → Green** and **Quishing QR → Red/Blocked** demonstrations work reliably.

The final product should look and behave like an early-stage **commercial cybersecurity product**, not a generic AI-generated CRUD dashboard.

---

## The product positioning I'd use

**Name:** Mr. Shield
**Category:** Active QR & URL Phishing Firewall
**One-line pitch:**

> **“Don’t scan blindly. Scan safely.”**

And the strongest demo story is:

**QR → Detect → Explain → Sandbox → Score → Block → Report**

That gives you a much stronger single product narrative than presenting the scanner, phishing detector, translator, sandbox, incident generator, and breach checker as unrelated features.
