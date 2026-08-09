import { validateUrlForSSRF } from './ssrfGuard.js';

export interface RedirectHop {
  step: number;
  url: string;
  domain: string;
  statusCode?: number;
  isShortener?: boolean;
  isSuspicious?: boolean;
  latencyMs?: number;
  notes?: string;
}

export interface RedirectChainResult {
  initialUrl: string;
  finalUrl: string;
  hops: RedirectHop[];
  totalRedirects: number;
  hasShortener: boolean;
  hasSuspiciousHop: boolean;
  error?: string;
}

const KNOWN_SHORTENERS = [
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'buff.ly',
  'ow.ly', 'rb.gy', 'cutt.ly', 'tiny.cc', 'shorturl.at', 'bl.ink'
];

export async function resolveRedirectChain(initialUrl: string, maxHops = 5): Promise<RedirectChainResult> {
  const hops: RedirectHop[] = [];
  let currentUrl = initialUrl;
  let hasShortener = false;
  let hasSuspiciousHop = false;

  for (let i = 0; i <= maxHops; i++) {
    const ssrfCheck = validateUrlForSSRF(currentUrl);
    if (!ssrfCheck.allowed) {
      hops.push({
        step: i + 1,
        url: currentUrl,
        domain: ssrfCheck.hostname || 'blocked',
        isSuspicious: true,
        notes: `SSRF Blocked: ${ssrfCheck.reason}`
      });
      return {
        initialUrl,
        finalUrl: currentUrl,
        hops,
        totalRedirects: Math.max(0, hops.length - 1),
        hasShortener,
        hasSuspiciousHop: true,
        error: ssrfCheck.reason
      };
    }

    const domain = ssrfCheck.hostname || '';
    const isShortener = KNOWN_SHORTENERS.some(s => domain.includes(s));
    if (isShortener) hasShortener = true;

    const hopInfo: RedirectHop = {
      step: i + 1,
      url: ssrfCheck.normalizedUrl || currentUrl,
      domain,
      isShortener
    };

    const startTime = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const response = await fetch(hopInfo.url, {
        method: 'HEAD',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) MrShieldFirewall/1.0 SecurityScanner'
        }
      });
      clearTimeout(timeoutId);

      hopInfo.latencyMs = Date.now() - startTime;
      hopInfo.statusCode = response.status;

      // Handle HTTP redirects (301, 302, 303, 307, 308)
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get('location');
        if (location) {
          let nextUrl = location;
          if (location.startsWith('/')) {
            const origin = new URL(hopInfo.url).origin;
            nextUrl = origin + location;
          }

          if (i === maxHops) {
            hopInfo.notes = 'Max redirect depth reached (5 hops)';
            hops.push(hopInfo);
            return {
              initialUrl,
              finalUrl: currentUrl,
              hops,
              totalRedirects: hops.length - 1,
              hasShortener,
              hasSuspiciousHop
            };
          }

          hops.push(hopInfo);
          currentUrl = nextUrl;
          continue;
        }
      }

      // Terminal node
      hops.push(hopInfo);
      break;

    } catch (err: any) {
      hopInfo.latencyMs = Date.now() - startTime;
      hopInfo.notes = err.name === 'AbortError' ? 'Request timed out (3.5s limit)' : 'Fetch error / domain unreachable';
      hops.push(hopInfo);
      break;
    }
  }

  return {
    initialUrl,
    finalUrl: hops[hops.length - 1]?.url || currentUrl,
    hops,
    totalRedirects: Math.max(0, hops.length - 1),
    hasShortener,
    hasSuspiciousHop
  };
}
