export interface BreachRecord {
  name: string;
  domain: string;
  breachDate: string;
  dataClasses: string[];
  description: string;
  isVerified: boolean;
}

export interface ExposureCheckResult {
  email: string;
  status: 'exposed' | 'clean';
  breachCount: number;
  breaches: BreachRecord[];
  exposedCategories: string[];
  recommendations: string[];
  checkedAt: string;
}

const MOCK_BREACH_DB: Record<string, BreachRecord[]> = {
  'demo@example.com': [
    {
      name: 'GlobalTech Data Leak 2024',
      domain: 'globaltech.example.com',
      breachDate: '2024-03-15',
      dataClasses: ['Email Addresses', 'Password Hashes', 'IP Addresses', 'Usernames'],
      description: 'A unauthorized database dump containing 4.2M user credentials was published on a darkweb forum.',
      isVerified: true
    },
    {
      name: 'CryptoX Exchange Breach',
      domain: 'cryptox.example.io',
      breachDate: '2023-11-02',
      dataClasses: ['Email Addresses', 'Hashed Passwords', 'Phone Numbers'],
      description: 'API misconfiguration exposed customer metadata and hashed credentials.',
      isVerified: true
    }
  ],
  'admin@test.com': [
    {
      name: 'Enterprise Cloud Portal Breach',
      domain: 'cloudportal.example.com',
      breachDate: '2025-01-20',
      dataClasses: ['Email Addresses', 'Passkeys', 'Session Tokens', 'Corporate Roles'],
      description: 'Credential stuffing attack targeted enterprise admin accounts.',
      isVerified: true
    }
  ]
};

export async function checkEmailExposure(email: string): Promise<ExposureCheckResult> {
  const cleanEmail = email.toLowerCase().trim();
  const checkedAt = new Date().toISOString();

  // Check in mock database first
  const foundBreaches = MOCK_BREACH_DB[cleanEmail];

  if (foundBreaches && foundBreaches.length > 0) {
    const categoriesSet = new Set<string>();
    foundBreaches.forEach(b => b.dataClasses.forEach(c => categoriesSet.add(c)));

    return {
      email: cleanEmail,
      status: 'exposed',
      breachCount: foundBreaches.length,
      breaches: foundBreaches,
      exposedCategories: Array.from(categoriesSet),
      recommendations: [
        'Immediately change passwords for all accounts sharing this email.',
        'Enable Hardware / App-based Multi-Factor Authentication (MFA/2FA).',
        'Check for unexpected active sessions or connected devices in critical services.',
        'Beware of targeted spear-phishing emails attempting to exploit leaked data.'
      ],
      checkedAt
    };
  }

  // Deterministic simulation for demo emails containing keywords
  if (cleanEmail.includes('breached') || cleanEmail.includes('hack') || cleanEmail.includes('pwned')) {
    const simulated: BreachRecord[] = [
      {
        name: 'DarkWeb Credential List 2025',
        domain: 'credential-dump.darknet',
        breachDate: '2025-05-10',
        dataClasses: ['Email Addresses', 'Bcrypt Password Hashes', 'Physical Addresses'],
        description: 'Aggregated comb list of compromised database records found in underground cybersecurity monitoring.',
        isVerified: true
      }
    ];

    return {
      email: cleanEmail,
      status: 'exposed',
      breachCount: 1,
      breaches: simulated,
      exposedCategories: ['Email Addresses', 'Bcrypt Password Hashes', 'Physical Addresses'],
      recommendations: [
        'Update master passwords immediately using a trusted password manager.',
        'Enable 2FA on primary email and financial accounts.'
      ],
      checkedAt
    };
  }

  // Clean record response
  return {
    email: cleanEmail,
    status: 'clean',
    breachCount: 0,
    breaches: [],
    exposedCategories: [],
    recommendations: [
      'No known exposures found in monitored database leaks.',
      'Maintain strong unique passwords for every service and keep 2FA enabled.'
    ],
    checkedAt
  };
}
