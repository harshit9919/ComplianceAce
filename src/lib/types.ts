
export type UserRole = 'admin' | 'sme' | 'qa' | 'viewer';

export type User = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: UserRole;
};

export type RequirementDocument = {
  id: string;
  title: string;
  createdAt: Date;
  summary: string;
  parsedText: string;
  complianceTags: string[];
};

export type TestCaseStatus = 'Generated' | 'Under Review' | 'Approved';
export type TestCasePriority = 'High' | 'Medium' | 'Low';

export type TestCase = {
  id: string;
  documentId: string;
  title: string;
  description: string;
  status: TestCaseStatus;
  priority: TestCasePriority;
  steps: string[];
  expectedResult: string;
  jiraIssueKey?: string;
  complianceTags: string[];
};
