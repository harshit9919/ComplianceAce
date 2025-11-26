
'use client';

import { notFound } from 'next/navigation';
import { mockTestCases } from '@/lib/data';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import type { TestCase, TestCaseStatus } from '@/lib/types';
import { Send, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { exportToJiraAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function TestCaseDetailPage({ params }: { params: { id: string } }) {
  const [testCase, setTestCase] = useState<TestCase | null>(null);
  const [status, setStatus] = useState<TestCaseStatus | undefined>(undefined);
  
  const { toast } = useToast();

  const [isExporting, setIsExporting] = useState(false);
  const [jiraIssueKey, setJiraIssueKey] = useState<string | undefined>(undefined);

  useEffect(() => {
    let foundTestCase: TestCase | undefined;
    try {
        const storedTcsString = sessionStorage.getItem('generatedTestCases');
        const allMockCases = mockTestCases.filter(mtc => !JSON.parse(storedTcsString || '[]').some((stc: TestCase) => stc.id === mtc.id));
        if (storedTcsString) {
            const allTestCases: TestCase[] = [...JSON.parse(storedTcsString), ...allMockCases];
            foundTestCase = allTestCases.find((tc) => tc.id === params.id);
        } else {
            foundTestCase = mockTestCases.find((tc) => tc.id === params.id);
        }
    } catch (e) {
        console.error("Failed to load test case from storage", e);
        foundTestCase = mockTestCases.find((tc) => tc.id === params.id);
    }
    
    if (foundTestCase) {
        setTestCase(foundTestCase);
        setStatus(foundTestCase.status);
        setJiraIssueKey(foundTestCase.jiraIssueKey);
    } else {
        // We delay notFound() to avoid flash of 404 on initial load
        setTimeout(() => {
            if (!testCase) notFound();
        }, 500);
    }
  }, [params.id, testCase]);
  
  if (!testCase) {
    // Or a loading spinner
    return <div>Loading test case...</div>;
  }

  const handleExport = async () => {
    setIsExporting(true);
    const result = await exportToJiraAction(testCase.id);
    if (result.success && result.jiraIssueKey) {
      toast({
        title: 'Export Successful',
        description: result.message,
      });
      setJiraIssueKey(result.jiraIssueKey);
      // In a real app, you'd also save this to the DB and update sessionStorage
    } else {
      toast({
        variant: 'destructive',
        title: 'Export Failed',
        description: result.message,
      });
    }
    setIsExporting(false);
  };
  
  const isApproved = status === 'Approved';

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="md:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-xl">{testCase.title}</CardTitle>
            <CardDescription>
              Review and edit the details of this test case.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" defaultValue={testCase.title} />
            </div>
            <div>
              <Label>Test Steps</Label>
              <ol className="mt-2 space-y-2">
                {testCase.steps.map((step, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                      {index + 1}
                    </span>
                    <Textarea defaultValue={step} rows={1} className="flex-grow resize-none" />
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <Label htmlFor="expectedResult">Expected Result</Label>
              <Textarea
                id="expectedResult"
                defaultValue={testCase.expectedResult}
                className="mt-2"
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button>Save Changes</Button>
          </CardFooter>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={(value) => setStatus(value as TestCaseStatus)}>
                <SelectTrigger id="status">
                  <SelectValue placeholder="Set status" />
                </SelectTrigger>
                <SelectContent>
                  {(['Generated', 'Under Review', 'Approved'] as TestCaseStatus[]).map(
                    (s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>Compliance Tags</Label>
              <div className="flex flex-wrap gap-2">
                {testCase.complianceTags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
             <Separator />
            <div className="space-y-2">
              <Label>Jira Integration</Label>
              {jiraIssueKey ? (
                <div className="flex items-center gap-2 rounded-md border border-green-500/50 bg-green-500/10 px-3 py-2">
                   <CheckCircle className="h-4 w-4 text-green-500" />
                   <p className="text-sm">
                        Exported as <Link href="#" className="font-medium text-primary hover:underline">{jiraIssueKey}</Link>
                   </p>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-md border border-yellow-500/50 bg-yellow-500/10 px-3 py-2">
                   <XCircle className="h-4 w-4 text-yellow-500" />
                   <p className="text-sm text-yellow-400">Not exported to Jira yet.</p>
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter>
             <Button onClick={handleExport} disabled={!isApproved || isExporting || !!jiraIssueKey} className="w-full">
                {isExporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                {jiraIssueKey ? 'Exported' : 'Export to Jira'}
             </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
