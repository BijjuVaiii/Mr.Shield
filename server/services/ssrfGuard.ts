import { URL } from 'url';

export interface SSRFValidationResult {
  allowed: boolean;
  reason?: string;
  normalizedUrl?: string;
  hostname?: string;
  isIpAddress?: boolean;
}

export function validateUrlForSSRF(urlInput: string): SSRFValidationResult {
  if (!urlInput || typeof urlInput !== 'string') {
    return { allowed: false, reason: 'Invalid or empty URL provided' };
  }

  let formatted = urlInput.trim();
  if (!/^https?:\/\//i.test(formatted)) {
    formatted = 'https://' + formatted;
  }

  try {
    const parsed = new URL(formatted);

    // Protocol check
    if (!['http:', 'https:'].includes(parsed.protocol.toLowerCase())) {
      return { allowed: false, reason: `Unsupported protocol: ${parsed.protocol}. Only HTTP and HTTPS are permitted.` };
    }

    const hostname = parsed.hostname.toLowerCase();

    // Check for explicit local hostnames
    if (['localhost', 'localhost.localdomain', '0.0.0.0', '::', '::1'].includes(hostname)) {
      return { allowed: false, reason: 'Target resolved to localhost or loopback address (SSRF blocked).' };
    }

    // Check IPv4 private & restricted subnets
    const isIPv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(hostname);
    if (isIPv4) {
      const parts = hostname.split('.').map(Number);
      const [a, b, c, d] = parts;

      // 127.0.0.0/8
      if (a === 127) {
        return { allowed: false, reason: 'Target resolved to loopback IPv4 range 127.x.x.x (SSRF blocked).', isIpAddress: true };
      }
      // 10.0.0.0/8
      if (a === 10) {
        return { allowed: false, reason: 'Target resolved to private network range 10.x.x.x (SSRF blocked).', isIpAddress: true };
      }
      // 172.16.0.0/12
      if (a === 172 && b >= 16 && b <= 31) {
        return { allowed: false, reason: 'Target resolved to private network range 172.16-31.x.x (SSRF blocked).', isIpAddress: true };
      }
      // 192.168.0.0/16
      if (a === 192 && b === 168) {
        return { allowed: false, reason: 'Target resolved to local subnet range 192.168.x.x (SSRF blocked).', isIpAddress: true };
      }
      // 169.254.169.254 cloud metadata
      if (a === 169 && b === 254) {
        return { allowed: false, reason: 'Target resolved to cloud metadata service endpoint 169.254.x.x (SSRF blocked).', isIpAddress: true };
      }
      // 0.0.0.0
      if (a === 0 && b === 0 && c === 0 && d === 0) {
        return { allowed: false, reason: 'Target resolved to 0.0.0.0 wildcard address (SSRF blocked).', isIpAddress: true };
      }
    }

    // Check for internal keyword domain tricks (e.g. metadata.google.internal)
    if (hostname.endsWith('.internal') || hostname.endsWith('.local') || hostname.endsWith('.onion')) {
      return { allowed: false, reason: 'Target uses internal/private domain TLD (.internal, .local, .onion).' };
    }

    return {
      allowed: true,
      normalizedUrl: parsed.href,
      hostname: parsed.hostname,
      isIpAddress: isIPv4
    };
  } catch (err) {
    return { allowed: false, reason: 'Malformed URL format' };
  }
}
