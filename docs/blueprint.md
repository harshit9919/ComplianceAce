# **App Name**: CompliGen-AI-MVP

## Core Features:

- Authentication: Firebase Auth (Email/Password + Google SSO). Roles: admin, sme, qa, viewer. Store roles in Firestore.
- Upload Requirement Document: Upload PDF/DOCX/TXT/PNG/JPG. Store raw file in Firebase Storage. Store parsed text in Firestore. Allow manual editing of parsed requirement text.
- Document Parsing: Cloud Function /api/parseDocument. Input: file URL or raw text. Output: title, summary, extracted sections (simple regex or LLM).
- Select Compliance Standards: A reusable compliance checkbox component with compliance standards such as FDA 510(k), FDA 21 CFR Part 11, ISO 13485, IEC 62304, ISO 9001, ISO 27001, GDPR, SOC 2, HITRUST. Custom tag input option. Store tags within requirement document.
- RAG-Assisted Test Case Generation: API: POST /api/generateTestcases. Retrieve top-k regulatory snippets from BigQuery using Vertex Embeddings. Pass requirement text + regulatory snippets to Gemini (Vertex AI). Produce structured test cases.
- Test Case Management: UI page listing all generated test cases. Detail view with steps, compliance tags, editable fields. Status workflow: Generated → Under Review → Approved.
- Export to Jira: API: /api/jira/export. Connect Jira via OAuth or PAT. Map fields: summary, description, labels. Export approved test cases. Save Jira issue key back to Firestore. If Jira not configured, return mock response with success flag.

## Style Guidelines:

- Keep UI minimal, Tailwind-based.