'use server';
/**
 * @fileOverview A simplified knowledge base for compliance standards.
 * In a real-world RAG system, this data would live in a vector database.
 */

export interface ComplianceStandard {
    key: string;
    label: string;
    description: string;
}

export const complianceSnippets: ComplianceStandard[] = [
    {
        key: 'FDA_510K',
        label: 'FDA 510(k)',
        description: 'A premarket submission made to FDA to demonstrate that the device to be marketed is as safe and effective, that is, substantially equivalent, to a legally marketed device. It focuses on device comparison and performance data.'
    },
    {
        key: 'FDA_21_CFR_PART_11',
        label: 'FDA 21 CFR Part 11',
        description: 'Concerns electronic records and electronic signatures. It requires systems to have audit trails, validation, record generation, and system access controls to ensure the integrity, authenticity, and confidentiality of electronic data.'
    },
    {
        key: 'ISO_13485',
        label: 'ISO 13485',
        description: 'Specifies requirements for a quality management system (QMS) for medical devices. It covers the entire lifecycle, including design, development, production, storage, and distribution.'
    },
    {
        key: 'IEC_62304',
        label: 'IEC 62304',
        description: 'A standard for the medical device software lifecycle processes. It defines requirements for software development, maintenance, and risk management, categorized by software safety classes (A, B, C).'
    },
    {
        key: 'ISO_9001',
        label: 'ISO 9001',
        description: 'A general standard for quality management systems applicable to any organization. It focuses on customer satisfaction, process-oriented approaches, and continual improvement.'
    },
    {
        key: 'ISO_27001',
        label: 'ISO 27001',
        description: 'An information security standard that specifies the requirements for an Information Security Management System (ISMS). It provides a framework for managing security risks, including policies, procedures, and technical controls.'
    },
    {
        key: 'GDPR',
        label: 'GDPR',
        description: 'The General Data Protection Regulation for the EU. It imposes strict rules on controlling and processing personally identifiable information (PII). Key principles include data minimization, consent, and the right to be forgotten.'
    },
    {
        key: 'SOC_2',
        label: 'SOC 2',
        description: 'A framework for managing customer data based on five "trust service principles": security, availability, processing integrity, confidentiality, and privacy. It involves audits and reports on the controls an organization has in place.'
    },
    {
        key: 'HITRUST',
        label: 'HITRUST',
        description: 'A security and privacy framework that harmonizes multiple standards like HIPAA, ISO 27001, and PCI DSS. It provides a certifiable framework for organizations that create, access, store, or exchange sensitive information.'
    },
];
