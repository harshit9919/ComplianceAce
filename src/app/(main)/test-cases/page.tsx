
'use client';

import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockTestCases, mockDocuments } from "@/lib/data";
import { FileText, ChevronDown } from "lucide-react";
import type { TestCase, TestCaseStatus, RequirementDocument } from "@/lib/types";
import { useEffect, useState, useMemo } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

const statusColors: Record<TestCaseStatus, string> = {
  Generated: "bg-blue-400/20 text-blue-400",
  "Under Review": "bg-yellow-400/20 text-yellow-400",
  Approved: "bg-green-400/20 text-green-400",
};

function TestCaseRow({ testCase: initialTestCase }: { testCase: TestCase }) {
  const [testCase, setTestCase] = useState<TestCase>(initialTestCase);
  const [isOpen, setIsOpen] = useState(false);

  const handleStatusChange = (newStatus: TestCaseStatus) => {
    const updatedTestCase = { ...testCase, status: newStatus };
    setTestCase(updatedTestCase);

    // In a real app, you would also update sessionStorage and your database here
    try {
      const storedTcsString = sessionStorage.getItem('generatedTestCases');
      if (storedTcsString) {
        const storedTcs: TestCase[] = JSON.parse(storedTcsString);
        const updatedTcs = storedTcs.map(tc => tc.id === updatedTestCase.id ? updatedTestCase : tc);
        sessionStorage.setItem('generatedTestCases', JSON.stringify(updatedTcs));
      }
    } catch (e) {
      console.error("Failed to update test case in sessionStorage", e);
    }
  };
  
  const shortDescription = (testCase.description || 'No description').substring(0, 70) + '...';


  return (
    <Collapsible asChild open={isOpen} onOpenChange={setIsOpen}>
      <>
        <TableRow>
          <TableCell className="w-[15%] text-sm font-mono">{testCase.id}</TableCell>
          <TableCell className="w-[40%] font-medium">
            <div>{testCase.title}</div>
            <div className="text-xs text-muted-foreground">{shortDescription}</div>
          </TableCell>
          <TableCell className="w-[15%] text-center">
            <Badge className={`border-transparent ${statusColors[testCase.status]}`}>
              {testCase.status}
            </Badge>
          </TableCell>
          <TableCell className="w-[20%]">
             <div className="flex flex-col items-center justify-center gap-1">
              {testCase.complianceTags.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="outline" className="w-fit">
                  {tag}
                </Badge>
              ))}
              {testCase.complianceTags.length > 2 && (
                <Badge variant="outline">+{testCase.complianceTags.length - 2}</Badge>
              )}
            </div>
          </TableCell>
          <TableCell className="w-[10%] text-right">
            <CollapsibleTrigger asChild>
                <Button variant="ghost" size="icon" className="transition-transform data-[state=open]:rotate-180">
                    <ChevronDown className="h-4 w-4" />
                    <span className="sr-only">Toggle Details</span>
                </Button>
            </CollapsibleTrigger>
          </TableCell>
        </TableRow>
        <CollapsibleContent asChild>
          <tr>
            <td colSpan={5}>
              <div className="bg-muted/30 p-6">
                <div className="grid gap-6">
                    <div>
                        <h4 className="mb-2 font-semibold">Test Steps</h4>
                        <ol className="list-decimal list-inside space-y-2 text-sm">
                            {testCase.steps.map((step, index) => (
                            <li key={index}>{step}</li>
                            ))}
                        </ol>
                    </div>
                    <Separator />
                    <div>
                        <h4 className="mb-2 font-semibold">Expected Result</h4>
                        <p className="text-sm">{testCase.expectedResult}</p>
                    </div>
                    <Separator />
                    <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2">
                        <div>
                            <Label htmlFor={`status-${testCase.id}`}>Status</Label>
                            <Select value={testCase.status} onValueChange={handleStatusChange}>
                                <SelectTrigger id={`status-${testCase.id}`}>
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
                        <Button disabled={testCase.status !== 'Approved'}>
                            Export to Jira
                        </Button>
                    </div>
                </div>
              </div>
            </td>
          </tr>
        </CollapsibleContent>
      </>
    </Collapsible>
  );
}


export default function TestCasesPage() {
  const [allTestCases, setAllTestCases] = useState<TestCase[]>(mockTestCases);
  const [allDocuments, setAllDocuments] = useState<RequirementDocument[]>(mockDocuments);
  const [sortBy, setSortBy] = useState<'id' | 'status-asc' | 'status-desc'>('id');

  useEffect(() => {
    try {
        const storedTcsString = sessionStorage.getItem('generatedTestCases');
        if (storedTcsString) {
            const generatedTcs: TestCase[] = JSON.parse(storedTcsString);
            const combinedTcs = [...generatedTcs, ...mockTestCases];
            const uniqueTcs = Array.from(new Map(combinedTcs.map(tc => [tc.id, tc])).values());
            setAllTestCases(uniqueTcs);
        }
    } catch (e) {
        console.error("Failed to load test cases from sessionStorage", e);
        setAllTestCases(mockTestCases);
    }
    
    try {
        const storedDocsString = sessionStorage.getItem('uploadedDocuments');
        if (storedDocsString) {
            const uploadedDocs: RequirementDocument[] = JSON.parse(storedDocsString).map((doc: any) => ({
                ...doc,
                createdAt: new Date(doc.createdAt)
            }));
            const combinedDocs = [...uploadedDocs, ...mockDocuments];
            const uniqueDocs = Array.from(new Map(combinedDocs.map(doc => [doc.id, doc])).values());
            setAllDocuments(uniqueDocs);
        }
    } catch(e) {
        console.error("Failed to load documents from sessionStorage", e);
        setAllDocuments(mockDocuments);
    }

  }, []);

  const documentsWithTestCases = useMemo(() => {
    const testCasesByDocId = allTestCases.reduce((acc, testCase) => {
      const docId = testCase.documentId;
      if (!acc[docId]) {
        acc[docId] = [];
      }
      acc[docId].push(testCase);
      return acc;
    }, {} as Record<string, TestCase[]>);
    
    // Define the logical order of statuses
    const statusOrder: Record<TestCaseStatus, number> = { 
      'Generated': 0, 
      'Under Review': 1, 
      'Approved': 2 
    };

    return allDocuments
      .map(doc => ({
        ...doc,
        testCases: (testCasesByDocId[doc.id] || []).sort((a, b) => {
            switch(sortBy) {
                case 'status-asc':
                    return statusOrder[a.status] - statusOrder[b.status];
                case 'status-desc':
                    return statusOrder[b.status] - statusOrder[a.status];
                case 'id':
                default:
                    // Fallback to localeCompare for consistent string sorting
                    return a.id.localeCompare(b.id);
            }
        }),
      }))
      .filter(doc => doc.testCases.length > 0);
  }, [allDocuments, allTestCases, sortBy]);


  return (
    <div className="space-y-6">
        <Card>
            <CardHeader className="flex-row items-center justify-between">
                <div>
                    <CardTitle className="font-headline">Test Cases by Project</CardTitle>
                    <CardDescription>
                    Manage and review all generated test cases, grouped by their source document.
                    </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <Label htmlFor="sort-by">Sort by</Label>
                    <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
                        <SelectTrigger id="sort-by" className="w-[180px]">
                            <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="id">Test Case ID</SelectItem>
                            <SelectItem value="status-asc">Status (Asc)</SelectItem>
                            <SelectItem value="status-desc">Status (Desc)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
        </Card>

        {documentsWithTestCases.map((doc) => (
            <Card key={doc.id}>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        {doc.title}
                    </CardTitle>
                    <CardDescription>
                        {doc.testCases.length} test case(s) generated for this document.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                    <TableHeader>
                        <TableRow>
                          <TableHead className="w-[15%]">Test Case ID</TableHead>
                          <TableHead className="w-[40%]">Test Case</TableHead>
                          <TableHead className="w-[15%] text-center">Status</TableHead>
                          <TableHead className="w-[20%] text-center">Compliance</TableHead>
                          <TableHead className="w-[10%] text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {doc.testCases.map((testCase) => (
                          <TestCaseRow key={testCase.id} testCase={testCase} />
                        ))}
                    </TableBody>
                    </Table>
                </CardContent>
            </Card>
        ))}
    </div>
  );
}
