
'use server';

import crypto from 'crypto';
import { VertexAI } from '@google-cloud/vertexai';
import { BigQuery } from '@google-cloud/bigquery';
import { ai } from '@/ai/genkit';
import {
  toCanonicalKey,
  inferComplianceTags,
  ComplianceKey,
} from '@/lib/compliance';

// -----------------------------------------------------------------------------
// TYPE DEFINITIONS
// -----------------------------------------------------------------------------

export type ComplianceRecord = {
  standard_id: string;
  standard_name: string;
  standard_version?: string;
  jurisdiction?: string;
  category?: string;
  requirement_id?: string;
  requirement_text?: string;
  evidence_needed?: string;
  testing_guidance?: string;
  keywords: string[];
  match_score?: number;
  keyword_matches?: number;
  requirement_id_match?: boolean;
};

export type IECClassification = {
  safety_class: 'A' | 'B' | 'C';
  description: string;
  indicators_found: Record<string, number>;
  risk_level: 'Low' | 'Medium' | 'High';
};

export type PhiDetection = {
  deIdentifiedText: string;
  phiFound: Record<string, number>;
};

export type RagTestCase = {
  test_case_id: string;
  title: string;
  description: string;
  test_type: string;
  preconditions?: string;
  test_steps: string[];
  expected_results: string;
  postconditions?: string;
  test_data?: string;
  priority?: string;
  severity?: string;
  environment?: string;
  automation_feasible?: boolean;
  estimated_duration?: string;
  compliance_tags: string[];
  iec_62304_class?: string;
  risk_level?: string;
  traceability?: string;
  dependencies?: string[];
  documentation_required?: string[];
  __metadata__?: Record<string, string>;
};

export type GeneratorResponse = {
  status: 'success' | 'error';
  message?: string;
  test_cases: RagTestCase[];
  requirement: string;
  phi_detected: Record<string, number>;
  iec_classification: IECClassification;
  matching_compliance: ComplianceRecord[];
  compliance_summary: {
    total_standards_matched: number;
    compliance_tags: string[];
    standard_references: string[];
    evidence_needed: string[];
    risk_level: string;
    safety_class: string;
  };
  generated_timestamp: string;
  test_types_generated: string[];
};

// -----------------------------------------------------------------------------
// CONSTANTS
// -----------------------------------------------------------------------------

const PHI_PATTERNS: Record<string, RegExp> = {
  name: /\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/g,
  ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
  phone: /\b\d{3}-\d{3}-\d{4}\b/g,
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
  mrn: /\bMRN[:\s]*\d{6,10}\b/gi,
  date: /\b\d{1,2}[/-]\d{1,2}[/-]\d{4}\b/g,
  address: /\b\d+\s+[A-Za-z\s]+\s+(Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd)\b/gi,
};

const IEC_62304_CLASSES = {
  A: 'Non-life-supporting software with no possibility of death or serious injury',
  B: 'Non-life-supporting software with possible non-serious injury',
  C: 'Life-supporting software with possible death or serious injury',
};

// -----------------------------------------------------------------------------
// MAIN CLASS
// -----------------------------------------------------------------------------

class HealthcareComplianceRAG {
  private projectId: string;
  private location: string;
  private vertexAI: VertexAI;
  private bigquery?: BigQuery | null = null;
  private complianceData: ComplianceRecord[] = [];

  constructor(opts: {
    projectId: string;
    location?: string;
    bigqueryDataset?: string;
    complianceTable?: string;
  }) {
    this.projectId = opts.projectId;
    this.location = opts.location ?? 'us-central1';

    this.vertexAI = new VertexAI({
      project: this.projectId,
      location: this.location,
    });

    if (opts.bigqueryDataset && opts.complianceTable) {
      try {
        this.bigquery = new BigQuery({ projectId: this.projectId });
      } catch {
        this.bigquery = null;
      }
    }

    this._loadDefaultCompliance();
  }

  // -----------------------------------------------------------------------------
  // LOAD DEFAULT COMPLIANCE (minimal RAG dataset)
  // -----------------------------------------------------------------------------

  private _loadDefaultCompliance() {
    this.complianceData = [
      {
        standard_id: 'GDPR_ART17',
        standard_name: 'GDPR',
        standard_version: '2016',
        jurisdiction: 'EU',
        category: 'Data Protection',
        requirement_id: 'Article 17',
        requirement_text: 'Right to erasure.',
        evidence_needed: 'Data deletion logs',
        testing_guidance: 'Verify user-initiated erasure fully deletes records.',
        keywords: ['erasure', 'gdpr', 'delete', 'personal data'],
      },
      {
        standard_id: 'IEC_62304_5.1',
        standard_name: 'IEC 62304',
        standard_version: '2006',
        jurisdiction: 'International',
        category: 'Medical Device Safety',
        requirement_id: 'IEC 62304 – 5.1',
        requirement_text: 'Software lifecycle documentation.',
        evidence_needed: 'SDLC documentation',
        testing_guidance: 'Verify software lifecycle artifacts exist.',
        keywords: ['sdlc', 'documentation', 'lifecycle', 'medical device'],
      },
    ];
  }

  // -----------------------------------------------------------------------------
  // INITIALIZE (load BigQuery if available)
  // -----------------------------------------------------------------------------

  async initialize() {
    if (!this.bigquery) return;
    try {
      const dataset = process.env.BQ_DATASET!;
      const table = process.env.BQ_COMPLIANCE_TABLE!;

      const [rows] = await this.bigquery.query({
        query: `SELECT * FROM \`${this.projectId}.${dataset}.${table}\` LIMIT 200`,
      });

      this.complianceData = rows.map((r: any) => ({
        ...r,
        keywords: typeof r.keywords === 'string'
          ? r.keywords.split(',').map((x: string) => x.trim())
          : [],
      }));
    } catch {
      // fallback to default loaded already
    }
  }

  // -----------------------------------------------------------------------------
  // PHI DE-IDENTIFICATION
  // -----------------------------------------------------------------------------

  public deIdentifyPhi(text: string): PhiDetection {
    let updated = text;
    const found: Record<string, number> = {};

    for (const [type, pattern] of Object.entries(PHI_PATTERNS)) {
      const matches = updated.match(pattern) ?? [];
      if (matches.length > 0) {
        found[type] = matches.length;
        for (const m of matches) {
          const token = `[${type.toUpperCase()}_${crypto
            .createHash('sha256')
            .update(m)
            .digest('hex')
            .slice(0, 10)}]`;
          updated = updated.replace(m, token);
        }
      }
    }

    return { deIdentifiedText: updated, phiFound: found };
  }

  // -----------------------------------------------------------------------------
  // MATCH COMPLIANCE
  // -----------------------------------------------------------------------------

  public findMatchingCompliance(text: string): ComplianceRecord[] {
    const lower = text.toLowerCase();

    const matches = this.complianceData
      .map((item) => {
        const kwMatches = item.keywords.filter((k) =>
          lower.includes(k.toLowerCase())
        ).length;

        return { ...item, match_score: kwMatches };
      })
      .filter((i) => i.match_score! > 0)
      .sort((a, b) => b.match_score! - a.match_score!);

    return matches.slice(0, 5);
  }

  // -----------------------------------------------------------------------------
  // IEC 62304 CLASSIFICATION
  // -----------------------------------------------------------------------------

  public classifyIec62304(requirement: string): IECClassification {
    const lower = requirement.toLowerCase();

    const C = ['death', 'critical', 'life', 'emergency', 'alert'];
    const B = ['patient', 'diagnostic', 'therapy', 'treatment'];
    const A = ['administrative', 'reporting', 'billing'];

    const score = { A: 0, B: 0, C: 0 };

    for (const w of C) if (lower.includes(w)) score.C++;
    for (const w of B) if (lower.includes(w)) score.B++;
    for (const w of A) if (lower.includes(w)) score.A++;

    const safety =
      score.C > 0 ? 'C' : score.B > 0 ? 'B' : ('A' as 'A' | 'B' | 'C');

    return {
      safety_class: safety,
      description: IEC_62304_CLASSES[safety],
      indicators_found: score,
      risk_level: safety === 'C' ? 'High' : safety === 'B' ? 'Medium' : 'Low',
    };
  }

  // -----------------------------------------------------------------------------
  // PARSE AI JSON
  // -----------------------------------------------------------------------------

  private parseJsonSafe(raw: string): RagTestCase[] | null {
    let cleaned = raw
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();

    try {
      const parsed = JSON.parse(cleaned);
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      console.error("DEBUG: Failed to parse JSON directly. Attempting to extract from string.");
      const match = cleaned.match(/\[[\s\S]*\]/);
      if (!match) {
        console.error("DEBUG: No JSON array found in the string.");
        return null;
      }

      try {
        return JSON.parse(match[0]);
      } catch(e) {
        console.error("DEBUG: Failed to parse extracted JSON array.", e);
        return null;
      }
    }
  }

  // -----------------------------------------------------------------------------
  // GENERATE TEST CASES USING LLM
  // -----------------------------------------------------------------------------

  private async runLLM(
    requirement: string,
    iec: IECClassification,
    tags: string[],
    complianceInfo: string
  ): Promise<RagTestCase[] | null> {
    const prompt = this.buildPrompt(requirement, iec, tags, complianceInfo);
    console.log("DEBUG: Sending the following prompt to AI:", prompt);

    const { text, usage } = await ai.generate({
      prompt,
      config: {
        temperature: 0.2,
        maxOutputTokens: 4096,
        topP: 0.8,
      },
    });

    const raw = text?.trim() ?? '';
    console.log("DEBUG: Received raw response from AI:", raw);
    console.log("DEBUG: AI usage stats:", usage);

    return this.parseJsonSafe(raw);
  }

  // -----------------------------------------------------------------------------
  // PROMPT GENERATION
  // -----------------------------------------------------------------------------

  private buildPrompt(
    requirement: string,
    iec: IECClassification,
    tags: string[],
    complianceInfo: string
  ) {
    return `
You are an expert Test Case Generator for medical device software.
Generate 5 comprehensive, IEC 62304-compliant software test cases based on the provided requirement.
The output MUST be a valid JSON array of objects, and nothing else.

Requirement: "${requirement}"

Context:
- IEC 62304 Safety Class: ${iec.safety_class} (${iec.risk_level} Risk)
- Applicable Compliance Standards: ${tags.join(', ')}
- Relevant Compliance Data from Knowledge Base: ${complianceInfo || 'N/A'}

Each test case object in the JSON array must have the following fields:
- test_case_id: (e.g., "TC-001")
- title: string
- description: string
- test_type: string ("positive", "negative", "boundary", "edge", "performance", "security")
- test_steps: string[]
- expected_results: string
- test_data: string (Provide example data)
- priority: string ("High", "Medium", or "Low")
- severity: string ("High", "Medium", or "Low")
- automation_feasible: boolean
- estimated_duration: string (e.g., "5 minutes")
- compliance_tags: string[]
- iec_62304_class: string ("A", "B", or "C")
- risk_level: string ("High", "Medium", or "Low")
- traceability: string (Link back to the specific requirement ID if available)

Example test case object:
{
  "test_case_id": "TC-001",
  "title": "Verify User Login with Valid Credentials",
  "description": "Ensures a registered user can log in successfully.",
  "test_type": "positive",
  "test_steps": ["Navigate to login page", "Enter valid username and password", "Click submit"],
  "expected_results": "User is redirected to the dashboard.",
  "test_data": "Username: testuser, Password: ValidPassword123!",
  "priority": "High",
  "severity": "High",
  "automation_feasible": true,
  "estimated_duration": "2 minutes",
  "compliance_tags": ["FDA 21 CFR Part 11"],
  "iec_62304_class": "${iec.safety_class}",
  "risk_level": "${iec.risk_level}",
  "traceability": "FR-001"
}

Return ONLY the JSON array. Do not include any other text or markdown formatting.`;
  }

  // -----------------------------------------------------------------------------
  // FALLBACK CASES
  // -----------------------------------------------------------------------------

  private fallbackCases(
    requirement: string,
    iec: IECClassification,
    tags: string[]
  ): RagTestCase[] {
    return ['positive', 'negative', 'boundary', 'edge'].map((type, idx) => ({
      test_case_id: `TC-${String(idx + 1).padStart(3, '0')}`,
      title: `Fallback test for ${type}`,
      description: `Auto-generated fallback test case (${type}).`,
      test_type: type,
      test_steps: ['1. Initialize system', '2. Execute the scenario', '3. Validate outcome'],
      expected_results: `System handles ${type} scenario.`,
      test_data: 'N/A',
      priority: 'Medium',
      severity: 'Medium',
      environment: 'General QA environment',
      automation_feasible: false,
      estimated_duration: '5 minutes',
      compliance_tags: tags,
      iec_62304_class: iec.safety_class,
      risk_level: iec.risk_level,
      traceability: requirement.slice(0, 50),
      dependencies: [],
      documentation_required: [],
    }));
  }

  // -----------------------------------------------------------------------------
  // MAIN RAG GENERATION (PUBLIC)
  // -----------------------------------------------------------------------------

  public async generateComprehensiveTestCases(
    requirementText: string
  ): Promise<GeneratorResponse> {
    console.log("DEBUG: Starting RAG process for requirement:", requirementText);
    try {
      // STEP 1 — PHI scrub
      const { deIdentifiedText, phiFound } = this.deIdentifyPhi(
        requirementText
      );
      console.log("DEBUG: Step 1/7 - PHI Scrub Complete. De-identified text:", deIdentifiedText, "PHI Found:", phiFound);

      // STEP 2 — Compliance matching
      const matching = this.findMatchingCompliance(deIdentifiedText);
      console.log("DEBUG: Step 2/7 - Compliance Matching Complete. Matches found:", matching.length);

      // STEP 3 — IEC class
      const iec = this.classifyIec62304(deIdentifiedText);
      console.log("DEBUG: Step 3/7 - IEC Classification Complete. Class:", iec.safety_class);

      // STEP 4 — Compliance tags
      const tags =
        matching
          .map((c) => toCanonicalKey(c.standard_name))
          .filter(Boolean) as ComplianceKey[] || [];

      if (!tags.length) {
        tags.push(...inferComplianceTags({ title: requirementText }));
      }

      const canonicalTags = Array.from(new Set(tags));
      console.log("DEBUG: Step 4/7 - Compliance Tags Assembled. Tags:", canonicalTags);

      // STEP 5 — Build compliance info
      const compInfo = matching
        .map(
          (m) =>
            `- ${m.standard_name} (${m.standard_id}): ${m.requirement_text?.slice(
              0,
              100
            )}`
        )
        .join('\n');
      console.log("DEBUG: Step 5/7 - Compliance Info for Prompt Complete.");

      // STEP 6 — LLM test case generation
      console.log("DEBUG: Step 6/7 - Running LLM to generate test cases...");
      let cases = await this.runLLM(
        deIdentifiedText,
        iec,
        canonicalTags,
        compInfo
      );

      if (!cases || cases.length === 0) {
        console.error("DEBUG: LLM generation or parsing failed. Using fallback cases.");
        // Fallback
        return {
          status: 'error',
          message: 'LLM generation failed; used fallback.',
          test_cases: this.fallbackCases(deIdentifiedText, iec, canonicalTags),
          requirement: deIdentifiedText,
          phi_detected: phiFound,
          iec_classification: iec,
          matching_compliance: matching,
          compliance_summary: {
            total_standards_matched: matching.length,
            compliance_tags: canonicalTags,
            standard_references: [],
            evidence_needed: [],
            risk_level: iec.risk_level,
            safety_class: iec.safety_class,
          },
          generated_timestamp: new Date().toISOString(),
          test_types_generated: ['fallback'],
        };
      }
      console.log("DEBUG: Step 6/7 - LLM Test Case Generation Successful. Cases found:", cases.length);

      // Inject compliance tags
      cases = cases.map((tc) => ({
        ...tc,
        compliance_tags: canonicalTags,
      }));
      
      console.log("DEBUG: Step 7/7 - RAG process finished successfully.");
      return {
        status: 'success',
        test_cases: cases,
        requirement: deIdentifiedText,
        phi_detected: phiFound,
        iec_classification: iec,
        matching_compliance: matching,
        compliance_summary: {
          total_standards_matched: matching.length,
          compliance_tags: canonicalTags,
          standard_references: [],
          evidence_needed: [],
          risk_level: iec.risk_level,
          safety_class: iec.safety_class,
        },
        generated_timestamp: new Date().toISOString(),
        test_types_generated: ['rag'],
      };
    } catch (err) {
      console.error('DEBUG: RAG Service Error - Caught exception in top-level try/catch block.', err);
      return {
        status: 'error',
        message: (err as Error).message || 'RAG service failed.',
        test_cases: [],
        requirement: requirementText,
        phi_detected: {},
        iec_classification: {
          safety_class: 'A',
          description: IEC_62304_CLASSES['A'],
          indicators_found: {},
          risk_level: 'Low',
        },
        matching_compliance: [],
        compliance_summary: {
          total_standards_matched: 0,
          compliance_tags: [],
          standard_references: [],
          evidence_needed: [],
          risk_level: 'Low',
          safety_class: 'A',
        },
        generated_timestamp: new Date().toISOString(),
        test_types_generated: ['none'],
      };
    }
  }
}

// -----------------------------------------------------------------------------
// SINGLETON INSTANCE PROVIDER
// -----------------------------------------------------------------------------

let cached: HealthcareComplianceRAG | null = null;

export async function getHealthcareComplianceGenerator() {
  if (cached) return cached;

  const projectId =
    process.env.PROJECT_ID ||
    process.env.GCLOUD_PROJECT ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (!projectId) {
    throw new Error('PROJECT_ID is required for HealthcareComplianceRAG');
  }

  cached = new HealthcareComplianceRAG({
    projectId,
    location: process.env.VERTEX_AI_LOCATION || 'us-central1',
    bigqueryDataset: process.env.BQ_DATASET,
    complianceTable: process.env.BQ_COMPLIANCE_TABLE,
  });

  await cached.initialize();
  return cached;
}

    
