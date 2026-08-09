export interface TargetBrand {
  id: string;
  name: string;
  officialDomains: string[];
  keywords: string[];
  icon: string;
}

export interface BrandDetectionResult {
  detected: boolean;
  impersonatedBrand: TargetBrand | null;
  matchType: 'legitimate' | 'impersonation_typosquatting' | 'impersonation_subdomain' | 'impersonation_keyword' | 'none';
  confidence: number; // 0-100
  details: string;
}

export const TARGET_BRANDS: TargetBrand[] = [
  {
    id: 'paypal',
    name: 'PayPal',
    officialDomains: ['paypal.com', 'paypal.me', 'paypal-corp.com'],
    keywords: ['paypa1', 'paypaI', 'paypal-secure', 'paypal-verify', 'paypal-update'],
    icon: 'credit-card'
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    officialDomains: ['microsoft.com', 'live.com', 'outlook.com', 'office365.com', 'office.com', 'azure.com', 'bing.com', 'msn.com', 'skype.com'],
    keywords: ['micros0ft', 'office365-login', 'outlook-login', 'azure-auth', 'mso365'],
    icon: 'windows'
  },
  {
    id: 'google',
    name: 'Google',
    officialDomains: ['google.com', 'gmail.com', 'youtube.com', 'accounts.google.com', 'gstatic.com', 'googlevideo.com'],
    keywords: ['g00gle', 'gmail-security', 'google-verify', 'accounts-google'],
    icon: 'chrome'
  },
  {
    id: 'apple',
    name: 'Apple',
    officialDomains: ['apple.com', 'icloud.com', 'apple.co'],
    keywords: ['app1e', 'icloud-login', 'apple-id-verify', 'apple-support'],
    icon: 'apple'
  },
  {
    id: 'amazon',
    name: 'Amazon',
    officialDomains: ['amazon.com', 'amazon.co.uk', 'aws.amazon.com', 'media-amazon.com'],
    keywords: ['amaz0n', 'amazon-pay-auth', 'prime-security-update', 'aws-login'],
    icon: 'shopping-cart'
  },
  {
    id: 'netflix',
    name: 'Netflix',
    officialDomains: ['netflix.com'],
    keywords: ['netflx', 'netflix-billing-update', 'netflix-verify'],
    icon: 'tv'
  },
  {
    id: 'facebook',
    name: 'Meta / Facebook',
    officialDomains: ['facebook.com', 'fb.com', 'meta.com', 'instagram.com', 'whatsapp.com', 'messenger.com'],
    keywords: ['faceb00k', 'meta-auth-login', 'instagram-verify-badge'],
    icon: 'facebook'
  },
  {
    id: 'github',
    name: 'GitHub',
    officialDomains: ['github.com', 'github.io', 'githubassets.com'],
    keywords: ['g1thub', 'github-login-verify'],
    icon: 'code'
  },
  {
    id: 'twitter',
    name: 'X / Twitter',
    officialDomains: ['twitter.com', 'x.com', 't.co'],
    keywords: ['tw1tter', 'x-login-auth'],
    icon: 'twitter'
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    officialDomains: ['linkedin.com', 'licdn.com'],
    keywords: ['linkdn', 'linkedin-verify'],
    icon: 'linkedin'
  },
  {
    id: 'binance',
    name: 'Binance',
    officialDomains: ['binance.com', 'binance.us'],
    keywords: ['b1nance', 'binance-verify-auth'],
    icon: 'coins'
  },
  {
    id: 'coinbase',
    name: 'Coinbase',
    officialDomains: ['coinbase.com'],
    keywords: ['c0inbase', 'coinbase-login-verify'],
    icon: 'wallet'
  },
  {
    id: 'chase',
    name: 'Chase Bank',
    officialDomains: ['chase.com'],
    keywords: ['chase-online-verify', 'chasebank-secure'],
    icon: 'landmark'
  }
];

// List of global top legitimate domains to guarantee zero false positives
export const GLOBAL_LEGITIMATE_DOMAINS = new Set([
  'facebook.com', 'fb.com', 'meta.com', 'instagram.com', 'whatsapp.com', 'messenger.com',
  'google.com', 'gmail.com', 'youtube.com', 'googlevideo.com', 'gstatic.com',
  'microsoft.com', 'live.com', 'outlook.com', 'office.com', 'azure.com', 'bing.com', 'linkedin.com',
  'apple.com', 'icloud.com',
  'amazon.com', 'aws.amazon.com',
  'netflix.com', 'spotify.com',
  'twitter.com', 'x.com', 't.co',
  'github.com', 'github.io', 'gitlab.com',
  'wikipedia.org', 'wikimedia.org',
  'reddit.com', 'stackexchange.com', 'stackoverflow.com',
  'discord.com', 'twitch.tv', 'tiktok.com', 'openai.com', 'chatgpt.com',
  'paypal.com', 'stripe.com', 'chase.com', 'bankofamerica.com', 'wellsfargo.com',
  'binance.com', 'coinbase.com'
]);

export function isDomainLegitimate(domain: string): boolean {
  const clean = domain.toLowerCase().trim();
  for (const leg of GLOBAL_LEGITIMATE_DOMAINS) {
    if (clean === leg || clean.endsWith('.' + leg)) {
      return true;
    }
  }
  return false;
}

// Levenshtein distance for string edit comparison
function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

export function detectBrandImpersonation(domain: string, pageText: string = ''): BrandDetectionResult {
  const cleanDomain = domain.toLowerCase().trim();
  const cleanPageText = pageText.toLowerCase();

  // PASS 1: Check if official domain for ANY brand
  for (const brand of TARGET_BRANDS) {
    const isOfficial = brand.officialDomains.some(off =>
      cleanDomain === off || cleanDomain.endsWith('.' + off)
    );

    if (isOfficial) {
      return {
        detected: true,
        impersonatedBrand: brand,
        matchType: 'legitimate',
        confidence: 100,
        details: `Verified official authenticated domain for ${brand.name}.`
      };
    }
  }

  // PASS 2: Check global legitimate domain whitelist
  if (isDomainLegitimate(cleanDomain)) {
    return {
      detected: false,
      impersonatedBrand: null,
      matchType: 'legitimate',
      confidence: 100,
      details: `Verified legitimate domain (${cleanDomain}).`
    };
  }

  // PASS 3: Domain-level spoofing checks (unauthorized domain embedding brand name)
  for (const brand of TARGET_BRANDS) {
    for (const off of brand.officialDomains) {
      if (cleanDomain.includes(off) && !cleanDomain.endsWith('.' + off) && cleanDomain !== off) {
        return {
          detected: true,
          impersonatedBrand: brand,
          matchType: 'impersonation_subdomain',
          confidence: 95,
          details: `Domain contains official brand domain string '${off}' embedded inside an unauthorized host domain ('${cleanDomain}').`
        };
      }
    }
  }

  // PASS 4: Check explicit typosquatting & suspicious brand keywords in domain name
  for (const brand of TARGET_BRANDS) {
    for (const kw of brand.keywords) {
      if (cleanDomain.includes(kw)) {
        return {
          detected: true,
          impersonatedBrand: brand,
          matchType: 'impersonation_typosquatting',
          confidence: 90,
          details: `Domain contains suspicious brand lookalike keyword '${kw}'.`
        };
      }
    }

    // Levenshtein distance against official domain prefixes
    const domainParts = cleanDomain.split('.')[0];
    for (const off of brand.officialDomains) {
      const offPart = off.split('.')[0];
      if (domainParts !== offPart && Math.abs(domainParts.length - offPart.length) <= 2) {
        const dist = levenshteinDistance(domainParts, offPart);
        if (dist === 1 || (offPart.length > 5 && dist === 2)) {
          return {
            detected: true,
            impersonatedBrand: brand,
            matchType: 'impersonation_typosquatting',
            confidence: 88,
            details: `Domain prefix '${domainParts}' is a typosquatted variant of brand '${offPart}' (edit distance ${dist}).`
          };
        }
      }
    }
  }

  // PASS 5: HTML Page Content Signal Check (ONLY for unverified/unknown domains)
  // Extracts page <title> or <h1> to prevent false positives from footer links / script tags
  if (cleanPageText) {
    const titleMatch = cleanPageText.match(/<title[^>]*>(.*?)<\/title>/i);
    const titleText = titleMatch ? titleMatch[1].toLowerCase() : '';
    const h1Match = cleanPageText.match(/<h1[^>]*>(.*?)<\/h1>/i);
    const h1Text = h1Match ? h1Match[1].toLowerCase() : '';
    const headerSignals = `${titleText} ${h1Text}`;

    for (const brand of TARGET_BRANDS) {
      const brandNameLower = brand.name.toLowerCase();
      if (headerSignals.includes(brandNameLower) || brand.keywords.some(k => titleText.includes(k))) {
        return {
          detected: true,
          impersonatedBrand: brand,
          matchType: 'impersonation_keyword',
          confidence: 75,
          details: `Page header/title displays ${brand.name} branding, but domain '${cleanDomain}' does not belong to ${brand.name}.`
        };
      }
    }
  }

  return {
    detected: false,
    impersonatedBrand: null,
    matchType: 'none',
    confidence: 0,
    details: 'No known brand impersonation detected.'
  };
}
