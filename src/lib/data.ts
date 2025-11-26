
import type { RequirementDocument, TestCase } from './types';

export const mockDocuments: RequirementDocument[] = [
  {
    id: 'doc-1',
    title: 'IRIS-_Initial_Requirements_v1.2.docx',
    createdAt: new Date('2023-10-26T10:00:00Z'),
    summary: 'Initial requirements for the IRIS imaging system, focusing on core functionality and user interface specifications.',
    parsedText: `
# IRIS Imaging System - Requirements v1.2

## 1. Introduction
This document outlines the functional and non-functional requirements for the IRIS Imaging System, a medical device intended for retinal scanning and analysis.

## 2. Functional Requirements
- **FR-001:** The system shall allow user authentication via username/password and SSO.
- **FR-002:** The system must be able to capture high-resolution images (>= 12 megapixels) of the retina.
- **FR-003:** The system shall provide tools for measuring retinal layer thickness.

## 3. Compliance Requirements
- **CR-001:** All electronic records and signatures must comply with FDA 21 CFR Part 11.
- **CR-002:** The device software development lifecycle must adhere to IEC 62304 standards.
- **CR-003:** The quality management system for the device must be compliant with ISO 13485.
`,
    complianceTags: ['FDA 21 CFR Part 11', 'IEC 62304', 'ISO 13485'],
  },
  {
    id: 'doc-2',
    title: 'Patient_Portal_Security_Spec.pdf',
    createdAt: new Date('2023-11-15T14:30:00Z'),
    summary: 'Security specifications for the new patient portal, covering data encryption, access control, and audit trails.',
    parsedText: `
# Patient Portal Security Specification v2.0

## 1. Overview
This document details the security measures that must be implemented for the web-based patient portal. The primary goal is to protect patient health information (PHI) and ensure compliance with relevant regulations.

## 2. Access Control
- **AC-001:** Role-based access control (RBAC) must be implemented for patients, clinicians, and administrators.
- **AC-002:** The system must enforce strong password policies.
- **AC-003:** Two-factor authentication (2FA) shall be available for all user roles.

## 3. Data Protection
- **DP-001:** All PHI must be encrypted at rest and in transit.
- **DP-002:** The system must be protected against common web vulnerabilities (OWASP Top 10).

## 4. Regulatory Compliance
- **RC-001:** The portal must be GDPR compliant for EU users.
- **RC-002:** The system must adhere to SOC 2 Type II security principles.
`,
    complianceTags: ['GDPR', 'SOC 2'],
  },
  {
    id: 'doc-3',
    title: 'Mobile_App_Sync_Protocol.txt',
    createdAt: new Date('2023-12-01T09:00:00Z'),
    summary: 'Defines the data synchronization protocol between the mobile application and the backend server for offline access.',
    parsedText: `
# Mobile App Synchronization Protocol v1.0

## 1. Scope
This document specifies the protocol for data synchronization between the CompliGen-AI mobile app and the central server.

## 2. Sync Logic
- **SL-001:** The app will use a timestamp-based approach to resolve conflicts.
- **SL-002:** Synchronization will occur automatically in the background every 5 minutes when a network connection is available.
- **SL-003:** A manual sync option must be available to the user.

## 3. Data Payload
- **DP-001:** Payloads will be in JSON format.
- **DP-002:** All communication will be over HTTPS.
`,
    complianceTags: ['ISO 27001', 'HITRUST'],
  },
];

export const mockTestCases: TestCase[] = [
  {
    id: 'tc-101',
    documentId: 'doc-1',
    title: 'Verify User Login with Valid Credentials',
    description: 'Ensures that a user with valid credentials can successfully log into the system.',
    status: 'Approved',
    priority: 'High',
    steps: [
      'Navigate to the login page.',
      'Enter a valid username.',
      'Enter the corresponding valid password.',
      'Click the "Log In" button.',
    ],
    expectedResult: 'User is successfully logged in and redirected to the main dashboard.',
    jiraIssueKey: 'IRIS-451',
    complianceTags: ['FDA 21 CFR Part 11'],
  },
  {
    id: 'tc-102',
    documentId: 'doc-1',
    title: 'Verify Image Capture Resolution',
    description: 'Checks if the captured image meets the minimum resolution requirement.',
    status: 'Under Review',
    priority: 'Medium',
    steps: [
      'Log in as a clinician.',
      'Initiate a new patient scan.',
      'Capture a retinal image.',
      'Inspect the properties of the saved image file.',
    ],
    expectedResult: 'The captured image resolution is 12 megapixels or greater.',
    complianceTags: ['IEC 62304'],
  },
    {
    id: 'tc-103',
    documentId: 'doc-1',
    title: 'Test Measurement Tool Accuracy',
    description: 'Verifies the accuracy of the retinal layer thickness measurement tool.',
    status: 'Generated',
    priority: 'High',
    steps: [
      'Load a calibration image with known dimensions.',
      'Use the measurement tool to measure a known distance.',
      'Record the measurement.',
    ],
    expectedResult: 'The measured distance is within +/- 0.5% of the known distance.',
    complianceTags: ['ISO 13485', 'IEC 62304'],
  },
  {
    id: 'tc-201',
    documentId: 'doc-2',
    title: 'Test Data Encryption in Transit',
    description: 'Verifies that all communication containing sensitive data is encrypted.',
    status: 'Generated',
    priority: 'High',
    steps: [
      'Use a network protocol analyzer (e.g., Wireshark).',
      'Perform various actions on the patient portal (login, view records).',
      'Capture the network traffic.',
      'Inspect the captured packets.',
    ],
    expectedResult: 'All traffic containing sensitive data between the client and server is encrypted using TLS 1.2 or higher.',
    complianceTags: ['GDPR', 'SOC 2'],
  },
  {
    id: 'tc-202',
    documentId: 'doc-2',
    title: 'Verify Role-Based Access Control for Clinicians',
    description: 'Ensures that a clinician can only access data they are authorized to see.',
    status: 'Approved',
    priority: 'High',
    steps: [
      'Log in as a clinician.',
      'Attempt to access the administrative dashboard.',
      'Attempt to view patient records not assigned to the clinician.',
    ],
    expectedResult: 'Access to the administrative dashboard is denied. Access to unauthorized patient records is denied.',
    complianceTags: ['SOC 2'],
  },
  {
    id: 'tc-301',
    documentId: 'doc-3',
    title: 'Manual Sync Button Test',
    description: 'This test case has no compliance tags to test the UI.',
    status: 'Generated',
    priority: 'Low',
    steps: [
      'Open the app.',
      'Go to settings.',
      'Press the "Sync Now" button.',
    ],
    expectedResult: 'A sync process is initiated.',
    complianceTags: [],
  },
];
