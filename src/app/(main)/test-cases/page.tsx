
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
import { ArrowRight, FileText } from "lucide-react";
import type { TestCase, TestCaseStatus, RequirementDocument } from "@/lib/types";
import { useEffect, useState, useMemo } from "react";

const statusColors: Record<TestCaseStatus, string> = {
  Generated: "bg-blue-400/20 text-blue-400",
  "Under Review": "bg-yellow-400/20 text-yellow-400",
  Approved: "bg-green-400/20 text-green-400",
};

export default function TestCasesPage() {
  const [allTestCases, setAllTestCases] = useState<TestCase[]>(mockTestCases);
  const [allDocuments, setAllDocuments] = useState<RequirementDocument[]>(mockDocuments);

  useEffect(() => {
    try {
        const storedTcsString = sessionStorage.getItem('generatedTestCases');
        if (storedTcsString) {
            const generatedTcs: TestCase[] = JSON.parse(storedTcsString);
            const combinedTcs = [...generatedTcs, ...mockTestCases];
            const uniqueTcs = Array.from(new Map(combinedTcs.map(tc => [tc.id, tc])).values());
            setAllTestCases(uniqueTcs.sort((a, b) => a.id.localeCompare(b.id)));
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

    return allDocuments
      .map(doc => ({
        ...doc,
        testCases: testCasesByDocId[doc.id] || [],
      }))
      .filter(doc => doc.testCases.length > 0);
  }, [allDocuments, allTestCases]);


  return (
    <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Test Cases by Project</CardTitle>
                <CardDescription>
                Manage and review all generated test cases, grouped by their source document.
                </CardDescription>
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
                        <TableHead>Title</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="hidden lg:table-cell">Compliance</TableHead>
                        <TableHead>
                            <span className="sr-only">Actions</span>
                        </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {doc.testCases.map((testCase) => (
                        <TableRow key={testCase.id}>
                            <TableCell className="font-medium">{testCase.title}</TableCell>
                            <TableCell>
                            <Badge
                                className={`border-transparent ${statusColors[testCase.status]}`}
                            >
                                {testCase.status}
                            </Badge>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">
                            <div className="flex flex-wrap gap-1">
                                {testCase.complianceTags.slice(0, 2).map((tag) => (
                                <Badge key={tag} variant="outline">
                                    {tag}
                                </Badge>
                                ))}
                                {testCase.complianceTags.length > 2 && (
                                    <Badge variant="outline">+{testCase.complianceTags.length - 2}</Badge>
                                )}
                            </div>
                            </TableCell>
                            <TableCell className="text-right">
                            <Button variant="ghost" size="icon" asChild>
                                <Link href={`/test-cases/${testCase.id}`}>
                                <ArrowRight className="h-4 w-4" />
                                <span className="sr-only">View</span>
                                </Link>
                            </Button>
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                    </Table>
                </CardContent>
            </Card>
        ))}
    </div>
  );
}
