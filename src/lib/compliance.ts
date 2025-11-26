/**
 * Single source of truth for compliance tag normalization.
 * All compliance tag operations should use functions from this file.
 */

// Canonical compliance tags (stored in Firestore)
export const COMPLIANCE_STANDARDS = {
    // Medical Device Software & Lifecycle
    IEC_62304: 'IEC 62304',
    IEC_62304_CLASS_A: 'IEC 62304 Class A',
    IEC_62304_CLASS_B: 'IEC 62304 Class B',
    IEC_62304_CLASS_C: 'IEC 62304 Class C',
    
    // Medical Device Quality & Risk Management
    ISO_13485: 'ISO 13485',
    ISO_14971: 'ISO 14971',
    ISO_14155: 'ISO 14155',
    
    // Medical Device Safety & Performance
    IEC_60601_1: 'IEC 60601-1',
    
    // Quality Management
    ISO_9001: 'ISO 9001',
    FDA_21_CFR_PART_820: 'FDA 21 CFR Part 820',
    
    // Information Security
    ISO_27001: 'ISO 27001',
    SOC_2: 'SOC 2',
    HITRUST: 'HITRUST',
    NIST_800_53: 'NIST 800-53',
    
    // Healthcare Privacy & Data Protection
    // HIPAA removed for GDPR-focused configuration
    GDPR: 'GDPR',
    
    // Regulatory & Submissions
    FDA_510K: 'FDA 510(k)',
    FDA_21_CFR_PART_11: 'FDA 21 CFR Part 11',
    FDA_GUIDANCE_CYBERSECURITY: 'FDA Cybersecurity',
    EU_MDR: 'EU MDR 2017/745',
    MDSAP: 'MDSAP',
    
    // Payment Security (if applicable)
    PCI_DSS: 'PCI DSS',
  } as const;
  
  export type ComplianceKey = keyof typeof COMPLIANCE_STANDARDS;
  export type ComplianceLabel = (typeof COMPLIANCE_STANDARDS)[ComplianceKey];
  
  // Reverse lookup: display label -> canonical key
  const LABEL_TO_KEY = new Map<string, ComplianceKey>();
  for (const [key, label] of Object.entries(COMPLIANCE_STANDARDS)) {
    LABEL_TO_KEY.set(label.toLowerCase(), key as ComplianceKey);
    LABEL_TO_KEY.set(label.replace(/\s+/g, '').toLowerCase(), key as ComplianceKey);
    LABEL_TO_KEY.set(key.toLowerCase(), key as ComplianceKey);
  }
  
  /**
   * Normalize any input (user-friendly or canonical) to canonical key.
   * Returns null if unrecognized.
   */
  export function toCanonicalKey(input: string | null | undefined): ComplianceKey | null {
    if (!input || typeof input !== 'string') return null;
  
    const normalized = input.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  
    // Direct lookup
    for (const [label, key] of LABEL_TO_KEY.entries()) {
      if (label.replace(/[^a-z0-9]/g, '') === normalized) {
        return key;
      }
    }
  
    // Fuzzy patterns for common variations
    if (normalized.includes('iec62304') || normalized.includes('iec62304')) {
      if (normalized.includes('classa')) return 'IEC_62304_CLASS_A';
      if (normalized.includes('classb')) return 'IEC_62304_CLASS_B';
      if (normalized.includes('classc')) return 'IEC_62304_CLASS_C';
      return 'IEC_62304';
    }
    if (normalized.includes('iec60601')) return 'IEC_60601_1';
    if (normalized.includes('iso13485')) return 'ISO_13485';
    if (normalized.includes('iso14155')) return 'ISO_14155';
    if (normalized.includes('iso14971')) return 'ISO_14971';
    if (normalized.includes('iso9001')) return 'ISO_9001';
    if (normalized.includes('iso27001') || normalized.includes('isoiec27001')) return 'ISO_27001';
    if (normalized.includes('gdpr') || normalized.includes('dataprotection')) return 'GDPR';
    
    // FDA Standards
    if (normalized.includes('fda')) {
      if (normalized.includes('510') || normalized.includes('510k')) return 'FDA_510K';
      if (normalized.includes('21cfr') || normalized.includes('21cfr11') || normalized.includes('part11')) return 'FDA_21_CFR_PART_11';
      if (normalized.includes('820') || normalized.includes('part820') || normalized.includes('qualitysystem')) return 'FDA_21_CFR_PART_820';
      if (normalized.includes('cybersecurity') || normalized.includes('cyber')) return 'FDA_GUIDANCE_CYBERSECURITY';
    }
    
    // EU & International
    if (normalized.includes('eumdr') || normalized.includes('mdr2017') || (normalized.includes('eu') && normalized.includes('mdr'))) return 'EU_MDR';
    if (normalized.includes('mdsap')) return 'MDSAP';
    
    // Security Standards
    if (normalized.includes('soc2') || (normalized.includes('soc') && normalized.includes('2'))) return 'SOC_2';
    if (normalized.includes('hitrust')) return 'HITRUST';
    if (normalized.includes('nist') && (normalized.includes('800') || normalized.includes('53'))) return 'NIST_800_53';
    if (normalized.includes('pcidss') || (normalized.includes('pci') && normalized.includes('dss'))) return 'PCI_DSS';
  
    return null;
  }
  
  /**
   * Convert array of mixed inputs to canonical keys (filters out unrecognized).
   */
  export function normalizeComplianceTags(inputs: Array<string | null | undefined>): ComplianceKey[] {
    const keys = new Set<ComplianceKey>();
    for (const input of inputs) {
      const key = toCanonicalKey(input);
      if (key) keys.add(key);
    }
    return Array.from(keys);
  }
  
  /**
   * Get display label for canonical key.
   */
  export function formatComplianceTag(key: ComplianceKey | string): string {
    return COMPLIANCE_STANDARDS[key as ComplianceKey] || key;
  }
  
  /**
   * Format array of keys to display labels.
   */
  export function formatComplianceTags(keys: Array<ComplianceKey | string>): string[] {
    return keys.map(formatComplianceTag);
  }
  
  /**
   * Infer compliance tags from test case content.
   */
  export function inferComplianceTags(testCase: {
    title?: string;
    description?: string;
    steps?: string[];
    expectedResults?: string;
    classificationTags?: string[];
  }): ComplianceKey[] {
    const text = [
      testCase.title,
      testCase.description,
      ...(testCase.steps || []),
      testCase.expectedResults,
      ...(testCase.classificationTags || []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
  
    const detected = new Set<ComplianceKey>();
  
    // Medical device indicators
    if (text.match(/\bmedical\b|\bdevice\b|\bpatient\b|\bclinical\b|\bhealthcare\b/)) {
      detected.add('ISO_13485');
      detected.add('IEC_62304');
    }
  
    // Specific standards
    // HIPAA detection removed for GDPR-focused builds; PHI/PII detection still handled separately
    if (text.match(/\bgdpr\b|\bprivacy\b|\bdata\s*protection\b|\bpersonal\s*data\b/)) detected.add('GDPR');
    if (text.match(/\brisk\s*management\b|\brisk\s*analysis\b|\bhazard\b|\bfmea\b/)) detected.add('ISO_14971');
    if (text.match(/\bsecurity\b|\bencryption\b|\baccess\s*control\b|\bcybersecurity\b/)) detected.add('ISO_27001');
    if (text.match(/\bclinical\s*investigation\b|\bclinical\s*trial\b|\bhuman\s*subject\b/)) detected.add('ISO_14155');
    if (text.match(/\bfda\b|\b510\s*k\b|\b510\(k\)\b/)) detected.add('FDA_510K');
    if (text.match(/\b21\s*cfr\s*part\s*11\b|\belectronic\s*records\b|\belectronic\s*signatures\b/)) detected.add('FDA_21_CFR_PART_11');
    if (text.match(/\b21\s*cfr\s*part\s*820\b|\bquality\s*system\s*regulation\b|\bqsr\b/)) detected.add('FDA_21_CFR_PART_820');
    if (text.match(/\bquality\s*management\b|\bqms\b|\biso\s*9001\b/)) detected.add('ISO_9001');
    if (text.match(/\beu\s*mdr\b|\bmdr\s*2017\b|\bmedical\s*device\s*regulation\b/)) detected.add('EU_MDR');
    if (text.match(/\biec\s*60601\b|\bmedical\s*electrical\s*equipment\b|\bbasic\s*safety\b/)) detected.add('IEC_60601_1');
    if (text.match(/\bhitrust\b|\bhitrust\s*csf\b/)) detected.add('HITRUST');
    if (text.match(/\bsoc\s*2\b|\bsoc2\b/)) detected.add('SOC_2');
    if (text.match(/\bnist\b|\bnist\s*800\b|\bfederal\s*security\b/)) detected.add('NIST_800_53');
    if (text.match(/\bmdsap\b|\bmedical\s*device\s*single\s*audit\b/)) detected.add('MDSAP');
    if (text.match(/\bpci\s*dss\b|\bpayment\s*card\b|\bcardholder\s*data\b/)) detected.add('PCI_DSS');
  
    // If nothing detected but mentions IEC or software lifecycle
    if (detected.size === 0 && text.match(/\biec\b|\bsoftware\s*life\s*cycle\b|\bsafety\s*class\b/)) {
      detected.add('IEC_62304');
    }
  
    return Array.from(detected);
  }
  
  /**
   * Get all compliance keys as an array (for validation, UI dropdowns, etc.)
   */
  export function getAllComplianceKeys(): ComplianceKey[] {
    return Object.keys(COMPLIANCE_STANDARDS) as ComplianceKey[];
  }
  
  /**
   * Get all compliance labels as an array
   */
  export function getAllComplianceLabels(): ComplianceLabel[] {
    return Object.values(COMPLIANCE_STANDARDS);
  }
  
  /**
   * Check if a string is a valid compliance key
   */
  export function isValidComplianceKey(key: string): key is ComplianceKey {
    return key in COMPLIANCE_STANDARDS;
  }
  