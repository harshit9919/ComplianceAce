

'use client';

import React, { useEffect, useState, useMemo } from "react";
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
import { FileText, ChevronDown, Pencil, Save, XCircle, Send, Loader2 } from "lucide-react";
import type { TestCase, TestCaseStatus, RequirementDocument, TestCasePriority } from "@/lib/types";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { exportToJiraAction } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";

const statusColors: Record<TestCaseStatus, string> = {
  Generated: "bg-blue-400/20 text-blue-400",
  "Under Review": "bg-yellow-400/20 text-yellow-400",
  Approved: "bg-green-400/20 text-green-400",
};

const priorityColors: Record<TestCasePriority, string> = {
    Low: "bg-gray-400/20 text-gray-400",
    Medium: "bg-orange-400/20 text-orange-400",
    High: "bg-red-400/20 text-red-400",
};

const priorityOrder: Record<TestCasePriority, number> = {
  High: 1,
  Medium: 2,
  Low: 3,
};


function TestCaseRow({ testCase: initialTestCase, onUpdate }: { testCase: TestCase, onUpdate: (updatedTestCase: TestCase) => void }) {
  const [testCase, setTestCase] = useState<TestCase>(initialTestCase);
  const [isEditing, setIsEditing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  // State for edited values
  const [editedTitle, setEditedTitle] = useState(testCase.title);
  const [editedDescription, setEditedDescription] = useState(testCase.description);
  const [editedSteps, setEditedSteps] = useState(testCase.steps.join('\n'));
  const [editedExpectedResult, setEditedExpectedResult] = useState(testCase.expectedResult);
  

  useEffect(() => {
    setTestCase(initialTestCase);
    resetEditedFields();
  }, [initialTestCase]);

  const resetEditedFields = () => {
    setEditedTitle(initialTestCase.title);
    setEditedDescription(initialTestCase.description);
    setEditedSteps(initialTestCase.steps.join('\n'));
    setEditedExpectedResult(initialTestCase.expectedResult);
  };


  const handleStatusChange = (newStatus: TestCaseStatus) => {
    const updatedTestCase = { ...testCase, status: newStatus };
    setTestCase(updatedTestCase);
    onUpdate(updatedTestCase);
  };
  
  const handlePriorityChange = (newPriority: TestCasePriority) => {
    const updatedTestCase = { ...testCase, priority: newPriority };
    setTestCase(updatedTestCase);
    onUpdate(updatedTestCase);
  };

  const handleSave = () => {
    const updatedTestCase: TestCase = {
      ...testCase,
      title: editedTitle,
      description: editedDescription,
      steps: editedSteps.split('\n').filter(step => step.trim() !== ''),
      expectedResult: editedExpectedResult,
    };
    setTestCase(updatedTestCase);
    onUpdate(updatedTestCase);
    setIsEditing(false);
  };

  const handleCancel = () => {
    resetEditedFields();
    setIsEditing(false);
  };

  const handleExport = async () => {
    setIsExporting(true);
    const result = await exportToJiraAction(testCase);
    setIsExporting(false);
  
    if (result) {
      toast({
        title: result.success ? 'Export Successful' : 'Export Failed',
        description: result.message,
        variant: result.success ? 'default' : 'destructive',
      });
  
      if (result.success && result.jiraIssueKey) {
        const updatedTestCase = { ...testCase, jiraIssueKey: result.jiraIssueKey };
        setTestCase(updatedTestCase);
        onUpdate(updatedTestCase);
      }
    } else {
      toast({
        title: 'Export Failed',
        description: 'An unknown error occurred during the export.',
        variant: 'destructive',
      });
    }
  };
  
  const shortDescription = (testCase.description || 'No description').substring(0, 70) + '...';


  return (
    <Collapsible asChild>
      <tbody className="border-b">
        <TableRow>
          <TableCell className="w-[150px] font-mono text-sm">{testCase.id}</TableCell>
          <TableCell>
              <div className="font-medium">{testCase.title}</div>
              <div className="text-xs text-muted-foreground">{shortDescription}</div>
          </TableCell>
          <TableCell className="w-[120px] text-center">
              <Badge className={`border-transparent ${priorityColors[testCase.priority]}`}>
              {testCase.priority}
              </Badge>
          </TableCell>
          <TableCell className="w-[150px] text-center">
              <Badge className={`border-transparent ${statusColors[testCase.status]}`}>
              {testCase.status}
              </Badge>
          </TableCell>
          <TableCell className="w-[80px] text-right">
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
              <div className="p-6 space-y-6">
                  
                  {isEditing ? (
                  <div className="space-y-4">
                      <div>
                      <Label htmlFor={`title-${testCase.id}`}>Title</Label>
                      <Input id={`title-${testCase.id}`} value={editedTitle} onChange={e => setEditedTitle(e.target.value)} />
                      </div>
                      <div>
                      <Label htmlFor={`desc-${testCase.id}`}>Description</Label>
                      <Textarea id={`desc-${testCase.id}`} value={editedDescription} onChange={e => setEditedDescription(e.target.value)} />
                      </div>
                      <div>
                      <Label htmlFor={`steps-${testCase.id}`}>Test Steps (one per line)</Label>
                      <Textarea id={`steps-${testCase.id}`} value={editedSteps} onChange={e => setEditedSteps(e.target.value)} className="min-h-[120px] font-mono" />
                      </div>
                      <div>
                      <Label htmlFor={`expected-${testCase.id}`}>Expected Result</Label>
                      <Textarea id={`expected-${testCase.id}`} value={editedExpectedResult} onChange={e => setEditedExpectedResult(e.target.value)} />
                      </div>
                  </div>
                  ) : (
                  <div className="space-y-4">
                      <div>
                          <h4 className="font-semibold">Description</h4>
                          <p className="text-sm text-muted-foreground">{testCase.description}</p>
                      </div>
                      <Separator />
                      <div>
                          <h4 className="font-semibold">Test Steps</h4>
                          <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                              {testCase.steps.map((step, index) => (
                              <li key={index}>{step}</li>
                              ))}
                          </ol>
                      </div>
                      <Separator />
                      <div>
                          <h4 className="font-semibold">Expected Result</h4>
                          <p className="text-sm text-muted-foreground">{testCase.expectedResult}</p>
                      </div>
                  </div>
                  )}

                  <Separator />
                  
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      {isEditing ? (
                        <div className="flex w-full justify-end gap-2">
                          <Button variant="outline" onClick={handleCancel}>
                            <XCircle className="mr-2 h-4 w-4" />
                            Cancel
                          </Button>
                          <Button onClick={handleSave}>
                            <Save className="mr-2 h-4 w-4" />
                            Save Changes
                          </Button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-4">
                            <div>
                              <Label htmlFor={`priority-${testCase.id}`} className="mb-2 block">
                                Priority
                              </Label>
                              <Select value={testCase.priority} onValueChange={handlePriorityChange}>
                                <SelectTrigger id={`priority-${testCase.id}`} className="w-[120px]">
                                  <SelectValue placeholder="Set priority" />
                                </SelectTrigger>
                                <SelectContent>
                                  {(['High', 'Medium', 'Low'] as TestCasePriority[]).map((p) => (
                                    <SelectItem key={p} value={p}>
                                      {p}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label htmlFor={`status-${testCase.id}`} className="mb-2 block">
                                Status
                              </Label>
                              <Select value={testCase.status} onValueChange={handleStatusChange}>
                                <SelectTrigger id={`status-${testCase.id}`} className="w-[150px]">
                                  <SelectValue placeholder="Set status" />
                                </SelectTrigger>
                                <SelectContent>
                                  {(['Generated', 'Under Review', 'Approved'] as TestCaseStatus[]).map((s) => (
                                    <SelectItem key={s} value={s}>
                                      {s}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="flex items-center justify-end gap-2">
                            {testCase.jiraIssueKey ? (
                              <Button variant="outline" asChild>
                                <a
                                  href={`${process.env.NEXT_PUBLIC_JIRA_BASE_URL}/browse/${testCase.jiraIssueKey}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  View in Jira: {testCase.jiraIssueKey}
                                </a>
                              </Button>
                            ) : (
                              <Button variant="outline" onClick={() => setIsEditing(true)}>
                                <Pencil className="mr-2 h-4 w-4" /> Edit
                              </Button>
                            )}
                            <Button
                              onClick={handleExport}
                              disabled={testCase.status !== 'Approved' || !!testCase.jiraIssueKey || isExporting}
                            >
                              {isExporting ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              ) : (
                                <Send className="mr-2 h-4 w-4" />
                              )}
                              {isExporting ? 'Exporting...' : 'Export to Jira'}
                            </Button>
                          </div>
                        </>
                      )}
                  </div>

              </div>
              </td>
          </tr>
        </CollapsibleContent>
      </tbody>
    </Collapsible>
  );
}


export default function TestCasesPage() {
  const [allTestCases, setAllTestCases] = useState<TestCase[]>(mockTestCases);
  const [allDocuments, setAllDocuments] = useState<RequirementDocument[]>(mockDocuments);
  const [filterBy, setFilterBy] = useState<TestCaseStatus | 'All'>('All');
  const [sortBy, setSortBy] = useState<'Default' | 'PriorityHighToLow' | 'PriorityLowToHigh'>('Default');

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

  const handleTestCaseUpdate = (updatedTestCase: TestCase) => {
    const newTestCases = allTestCases.map(tc => tc.id === updatedTestCase.id ? updatedTestCase : tc);
    setAllTestCases(newTestCases);
    
    try {
      const storedTcsString = sessionStorage.getItem('generatedTestCases');
      const storedTcs: TestCase[] = storedTcsString ? JSON.parse(storedTcsString) : [];
      const isUpdatedInStorage = storedTcs.some(tc => tc.id === updatedTestCase.id);

      if (isUpdatedInStorage) {
         const updatedTcs = storedTcs.map(tc => tc.id === updatedTestCase.id ? updatedTestCase : tc);
         sessionStorage.setItem('generatedTestCases', JSON.stringify(updatedTcs));
      } else {
        // If it was a mock test case, we might need to add it to session storage now
        const combinedTcs = [...storedTcs, ...mockTestCases];
        const uniqueTcs = Array.from(new Map(combinedTcs.map(tc => [tc.id, tc])).values());
        const updatedUniqueTcs = uniqueTcs.map(tc => tc.id === updatedTestCase.id ? updatedTestCase : tc);
        const generatedOnly = updatedUniqueTcs.filter(tc => !mockTestCases.find(mtc => mtc.id === tc.id) || tc.jiraIssueKey);
        sessionStorage.setItem('generatedTestCases', JSON.stringify(generatedOnly));
      }

    } catch (e) {
      console.error("Failed to update test case in sessionStorage", e);
    }
  };

  const documentsWithTestCases = useMemo(() => {
    const testCasesByDocId = allTestCases.reduce((acc, testCase) => {
      const docId = testCase.documentId;
      if (!acc[docId]) {
        acc[docId] = [];
      }
      acc[docId].push(testCase);
      return acc;
    }, {} as Record<string, TestCase[]>);

    return allDocuments
      .map(doc => {
        let docTestCases = testCasesByDocId[doc.id] || [];
        
        // Filter
        if (filterBy !== 'All') {
          docTestCases = docTestCases.filter(tc => tc.status === filterBy);
        }
        
        // Sort
        if (sortBy === 'PriorityHighToLow') {
          docTestCases.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
        } else if (sortBy === 'PriorityLowToHigh') {
          docTestCases.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
        } else {
          docTestCases.sort((a, b) => a.id.localeCompare(b.id));
        }

        return {
          ...doc,
          testCases: docTestCases,
        };
      })
      .filter(doc => doc.testCases.length > 0);
  }, [allDocuments, allTestCases, filterBy, sortBy]);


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
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Label htmlFor="sort-by">Sort by</Label>
                        <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
                            <SelectTrigger id="sort-by" className="w-[180px]">
                                <SelectValue placeholder="Sort by" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Default">Default</SelectItem>
                                <SelectItem value="PriorityHighToLow">Priority: High to Low</SelectItem>
                                <SelectItem value="PriorityLowToHigh">Priority: Low to High</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-center gap-2">
                        <Label htmlFor="filter-by">Filter by Status</Label>
                        <Select value={filterBy} onValueChange={(value) => setFilterBy(value as any)}>
                            <SelectTrigger id="filter-by" className="w-[180px]">
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="All">All Statuses</SelectItem>
                                <SelectItem value="Generated">Generated</SelectItem>
                                <SelectItem value="Under Review">Under Review</SelectItem>
                                <SelectItem value="Approved">Approved</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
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
                        {doc.testCases.length} test case(s) found for this document.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                      <TableHeader>
                          <TableRow>
                            <TableHead className="w-[150px]">Test Case ID</TableHead>
                            <TableHead>Test Case</TableHead>
                            <TableHead className="w-[120px] text-center">Priority</TableHead>
                            <TableHead className="w-[150px] text-center">Status</TableHead>
                            <TableHead className="w-[80px] text-right">Actions</TableHead>
                          </TableRow>
                      </TableHeader>
                      {doc.testCases.map((testCase) => (
                          <TestCaseRow key={testCase.id} testCase={testCase} onUpdate={handleTestCaseUpdate} />
                      ))}
                    </Table>
                </CardContent>
            </Card>
        ))}
        {documentsWithTestCases.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
                No test cases found for the selected filter.
            </CardContent>
          </Card>
        )}
    </div>
  );
}
