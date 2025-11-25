import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { ArrowRight, FileText, ListChecks, CheckCircle } from 'lucide-react';
import { mockDocuments, mockTestCases } from '@/lib/data';

export default function DashboardPage() {
  const totalDocs = mockDocuments.length;
  const totalTests = mockTestCases.length;
  const approvedTests = mockTestCases.filter(tc => tc.status === 'Approved').length;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Documents Processed
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDocs}</div>
            <p className="text-xs text-muted-foreground">
              Total requirement documents uploaded.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Test Cases Generated
            </CardTitle>
            <ListChecks className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTests}</div>
            <p className="text-xs text-muted-foreground">
              Across all documents.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved Tests</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedTests}</div>
            <p className="text-xs text-muted-foreground">
              Ready for export.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Get Started</CardTitle>
          <CardDescription>
            Choose an action to begin your compliance workflow.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col items-start rounded-lg border p-6">
            <h3 className="text-lg font-semibold mb-2">Upload a Document</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Start by uploading a new requirement document to be parsed and analyzed by the AI.
            </p>
            <Button asChild>
              <Link href="/documents">
                Upload Document <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="flex flex-col items-start rounded-lg border p-6">
            <h3 className="text-lg font-semibold mb-2">View Test Cases</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Review, manage, and approve the test cases that have been automatically generated.
            </p>
            <Button asChild variant="secondary">
              <Link href="/test-cases">
                Go to Test Cases <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
