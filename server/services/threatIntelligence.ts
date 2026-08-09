export interface ThreatIntelligenceCheck {
  isIpLogger: boolean;
  isExecutablePayload: boolean;
  isHomographAttack: boolean;
  isKeywordStacking: boolean;
  isFingerprinting: boolean;
  threatDetails: string[];
}

export const KNOWN_IP_LOGGER_DOMAINS = new Set([
  'iplogger.com', 'iplogger.org', 'iplogger.ru', 'iplogger.co', 'iplogger.info', 'iplogger.net', 'iplogger.biz',
  'grabify.link', 'grabify.org', 'grabify.net',
  'bmwforum.co', 'leaked.site', 'yip.su', '2no.co', 'blasze.com', 'ps3cfw.com', 'ezstat.ru',
  'canarytokens.com', 'canarytokens.org',
  'linkexpander.com', 'dateing.club', 'sporty-app.com', 'fortnight.space', 'stopify.co',
  'location.host', 'pills.com', 'mine.com', 'images.club', 'tracking.link'
]);

export const IP_LOGGER_KEYWORDS = [
  'iplogger', 'grabify', 'ip-logger', 'iplog', 'trackip', 'iplocation', 'iplink', 'canarytoken', 'locationtracker', 'stopify'
];

export const EXECUTABLE_EXTENSIONS = [
  '.exe', '.scr', '.vbs', '.bat', '.cmd', '.ps1', '.apk', '.iso', '.dmg', '.dll', '.jar', '.msi', '.hta', '.cpl', '.pif'
];

export function isIpLoggerDomain(hostname: string): boolean {
  const clean = hostname.toLowerCase().trim();
  for (const domain of KNOWN_IP_LOGGER_DOMAINS) {
    if (clean === domain || clean.endsWith('.' + domain)) {
      return true;
    }
  }
  for (const kw of IP_LOGGER_KEYWORDS) {
    if (clean.includes(kw)) {
      return true;
    }
  }
  return false;
}

export function isExecutableUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname.toLowerCase();
    return EXECUTABLE_EXTENSIONS.some(ext => pathname.endsWith(ext));
  } catch {
    return false;
  }
}

export function isPunycodeHomograph(hostname: string): boolean {
  return hostname.toLowerCase().startsWith('xn--');
}

export function isKeywordStackingDomain(hostname: string): boolean {
  const clean = hostname.toLowerCase();
  const parts = clean.split('.')[0];
  const dashes = (parts.match(/-/g) || []).length;
  const securityWords = ['login', 'verify', 'secure', 'auth', 'update', 'account', 'support', 'billing', 'service'];
  const matchedWords = securityWords.filter(w => parts.includes(w));
  return dashes >= 2 && matchedWords.length >= 2;
}

export function containsFingerprintingScript(htmlText: string): boolean {
  if (!htmlText) return false;
  const lower = htmlText.toLowerCase();
  const hasWebRtc = lower.includes('rtcpeerconnection') || lower.includes('createoffer');
  const hasGeo = lower.includes('geolocation.getcurrentposition');
  const hasCanvas = lower.includes('todataurl') && lower.includes('canvas');
  return (hasWebRtc || hasGeo) && (hasCanvas || lower.includes('fingerprint') || lower.includes('telemetry'));
}
