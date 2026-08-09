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
    keywords: ['paypal', 'paypa1', 'paypaI', 'paypal-secure', 'paypal-verify'],
    icon: 'credit-card'
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    officialDomains: ['microsoft.com', 'live.com', 'outlook.com', 'office365.com', 'office.com', 'azure.com'],
    keywords: ['microsoft', 'micros0ft', 'office365', 'outlook-login', 'azure-auth', 'mso365'],
    icon: 'windows'
  },
  {
    id: 'google',
    name: 'Google',
    officialDomains: ['google.com', 'gmail.com', 'youtube.com', 'accounts.google.com'],
    keywords: ['google', 'g00gle', 'gmail-security', 'google-verify', 'accounts-google'],
    icon: 'chrome'
  },
  {
    id: 'apple',
    name: 'Apple',
    officialDomains: ['apple.com', 'icloud.com'],
    keywords: ['apple', 'app1e', 'icloud-login', 'apple-id-verify', 'apple-support'],
    icon: 'apple'
  },
  {
    id: 'amazon',
    name: 'Amazon',
    officialDomains: ['amazon.com', 'amazon.co.uk', 'aws.amazon.com'],
    keywords: ['amazon', 'amaz0n', 'amazon-pay', 'prime-security', 'aws-login'],
    icon: 'shopping-cart'
  },
  {
    id: 'netflix',
    name: 'Netflix',
    officialDomains: ['netflix.com'],
    keywords: ['netflix', 'netflx', 'netflix-billing', 'netflix-verify'],
    icon: 'tv'
  },
  {
    id: 'facebook',
    name: 'Meta / Facebook',
    officialDomains: ['facebook.com', 'meta.com', 'instagram.com'],
    keywords: ['facebook', 'faceb00k', 'meta-auth', 'instagram-verify'],
    icon: 'facebook'
  },
  {
    id: 'binance',
    name: 'Binance',
    officialDomains: ['binance.com', 'binance.us'],
    keywords: ['binance', 'binance-log', 'b1nance', 'binance-verify'],
    icon: 'coins'
  },
  {
    id: 'coinbase',
    name: 'Coinbase',
    officialDomains: ['coinbase.com'],
    keywords: ['coinbase', 'coinbase-login', 'c0inbase'],
    icon: 'wallet'
  },
  {
    id: 'chase',
    name: 'Chase Bank',
    officialDomains: ['chase.com'],
    keywords: ['chase', 'chase-online', 'chasebank'],
    icon: 'landmark'
  }
];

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

  for (const brand of TARGET_BRANDS) {
    // Check if official domain
    const isOfficial = brand.officialDomains.some(off =>
      cleanDomain === off || cleanDomain.endsWith('.' + off)
    );

    if (isOfficial) {
      return {
        detected: true,
        impersonatedBrand: brand,
        matchType: 'legitimate',
        confidence: 100,
        details: `Official authenticated domain for ${brand.name}.`
      };
    }

    // Check subdomain spoofing (e.g. paypal.com.attacker-site.com)
    for (const off of brand.officialDomains) {
      if (cleanDomain.includes(off) && !cleanDomain.endsWith('.' + off)) {
        return {
          detected: true,
          impersonatedBrand: brand,
          matchType: 'impersonation_subdomain',
          confidence: 95,
          details: `Domain contains official brand string '${off}' embedded inside an unauthorized host domain ('${cleanDomain}').`
        };
      }
    }

    // Check keyword & typosquatting match in domain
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

    // Check Levenshtein distance against official domains
    const domainParts = cleanDomain.split('.')[0];
    for (const off of brand.officialDomains) {
      const offPart = off.split('.')[0];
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

    // Check page content signals matching brand name without official domain
    if (cleanPageText && (cleanPageText.includes(brand.name.toLowerCase()) || brand.keywords.some(k => cleanPageText.includes(k)))) {
      return {
        detected: true,
        impersonatedBrand: brand,
        matchType: 'impersonation_keyword',
        confidence: 75,
        details: `Page content displays ${brand.name} branding, but domain '${cleanDomain}' does not belong to ${brand.name}.`
      };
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
