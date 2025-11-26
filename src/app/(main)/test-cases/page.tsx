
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
import { ArrowRight } from "lucide-react";
import type { TestCase, TestCaseStatus } from "@/lib/types";
import { useEffect, useState } from "react";

const statusColors: Record<TestCaseStatus, string> = {
  Generated: "bg-blue-400/20 text-blue-400",
  "Under Review": "bg-yellow-400/20 text-yellow-400",
  Approved: "bg-green-400/20 text-green-400",
};

export default function TestCasesPage() {
  const [allTestCases, setAllTestCases] = useState<TestCase[]>(mockTestCases);
  const [allDocuments, setAllDocuments] = useState(mockDocuments);

  useEffect(() => {
    // Load generated test cases from sessionStorage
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
    
    // Load uploaded documents from sessionStorage
    try {
        const storedDocsString = sessionStorage.getItem('uploadedDocuments');
        if (storedDocsString) {
            const uploadedDocs = JSON.parse(storedDocsString);
            const combinedDocs = [...uploadedDocs, ...mockDocuments];
            const uniqueDocs = Array.from(new Map(combinedDocs.map(doc => [doc.id, doc])).values());
            setAllDocuments(uniqueDocs);
        }
    } catch(e) {
        console.error("Failed to load documents from sessionStorage", e);
        setAllDocuments(mockDocuments);
    }

  }, []);

  const getDocumentTitle = (docId: string) =>
    allDocuments.find((d) => d.id === docId)?.title || "Unknown Document";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Test Cases</CardTitle>
        <CardDescription>
          Manage and review all generated test cases.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Document</TableHead>
              <TableHead className="hidden lg:table-cell">Compliance</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allTestCases.map((testCase) => (
              <TableRow key={testCase.id}>
                <TableCell className="font-medium">{testCase.title}</TableCell>
                <TableCell>
                  <Badge
                    className={`border-transparent ${statusColors[testCase.status]}`}
                  >
                    {testCase.status}
                  </Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell text-muted-foreground">
                  {getDocumentTitle(testCase.documentId)}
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
  );
}
