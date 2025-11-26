
'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';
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
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useEffect, useState, useMemo } from 'react';
import type { TestCase, RequirementDocument } from '@/lib/types';
import { mockTestCases, mockDocuments } from '@/lib/data';
import { BarChartIcon, Link as LinkIcon, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

type ChartData = {
  status: string;
  count: number;
};

const chartConfig = {
  count: {
    label: 'Test Cases',
  },
  Generated: {
    label: 'Generated',
    color: 'hsl(var(--chart-1))',
  },
  'Under Review': {
    label: 'Under Review',
    color: 'hsl(var(--chart-2))',
  },
  Approved: {
    label: 'Approved',
    color: 'hsl(var(--chart-3))',
  },
  UnderReview: { label: 'Under Review', color: 'hsl(var(--chart-2))' },
} satisfies ChartConfig;


export default function AnalyticsPage() {
  const [allTestCases, setAllTestCases] = useState<TestCase[]>([]);
  const [allDocuments, setAllDocuments] = useState<RequirementDocument[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  
  useEffect(() => {
    try {
      const storedDocsString = sessionStorage.getItem('uploadedDocuments');
      const storedDocs = storedDocsString 
        ? JSON.parse(storedDocsString).map((doc: any) => ({ ...doc, createdAt: new Date(doc.createdAt) })) 
        : [];
      const combinedDocs = [...storedDocs, ...mockDocuments];
      const uniqueDocs = Array.from(new Map(combinedDocs.map(doc => [doc.id, doc])).values());
      setAllDocuments(uniqueDocs);
    } catch (e) {
      console.error("Failed to load documents from sessionStorage", e);
      setAllDocuments(mockDocuments);
    }
    
    try {
      const storedTcsString = sessionStorage.getItem('generatedTestCases');
      const storedTcs = storedTcsString ? JSON.parse(storedTcsString) : [];
      const combinedTcs = [...storedTcs, ...mockTestCases];
      const uniqueTcs = Array.from(new Map(combinedTcs.map(tc => [tc.id, tc])).values());
      setAllTestCases(uniqueTcs);
    } catch (e) {
      console.error("Failed to load test cases from sessionStorage", e);
      setAllTestCases(mockTestCases);
    }
  }, []);
  
  const selectedProjectTestCases = useMemo(() => {
    if (!selectedProjectId) {
      return [];
    }
    return allTestCases.filter(tc => tc.documentId === selectedProjectId);
  }, [allTestCases, selectedProjectId]);

  const chartData = useMemo(() => {
    const statusCounts = selectedProjectTestCases.reduce(
      (acc, tc) => {
        acc[tc.status] = (acc[tc.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const data: ChartData[] = Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
    }));
    
    return data;
  }, [selectedProjectTestCases]);

  const selectedProject = useMemo(() => {
    if (!selectedProjectId) return null;
    return allDocuments.find(doc => doc.id === selectedProjectId);
  }, [allDocuments, selectedProjectId]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="items-center gap-4 sm:flex-row">
           <div className="flex-1">
            <CardTitle className="font-headline">Test Case Status Overview</CardTitle>
            <CardDescription>
              {selectedProject ? `A summary of test cases for "${selectedProject.title}".` : 'Select a project to view its analytics.'}
            </CardDescription>
           </div>
           <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
              <SelectTrigger className="w-full sm:w-[240px]">
                  <SelectValue placeholder="Select a project" />
              </SelectTrigger>
              <SelectContent>
                  {allDocuments.map(doc => (
                      <SelectItem key={doc.id} value={doc.id}>{doc.title}</SelectItem>
                  ))}
              </SelectContent>
           </Select>
        </CardHeader>
        <CardContent>
          {selectedProjectId ? (
              <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
              <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={chartData} accessibilityLayer>
                  <CartesianGrid vertical={false} />
                  <XAxis
                      dataKey="status"
                      tickLine={false}
                      tickMargin={10}
                      axisLine={false}
                      tickFormatter={(value) => value}
                  />
                  <YAxis allowDecimals={false} />
                  <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Bar dataKey="count" radius={4}>
                      {chartData.map((entry) => {
                          const statusKey = entry.status.replace(' ', '') as keyof typeof chartConfig;
                          const color = chartConfig[statusKey]?.color || chartConfig[entry.status as keyof typeof chartConfig]?.color;
                          return <Cell key={`cell-${entry.status}`} fill={color} />;
                      })}
                  </Bar>
                  </BarChart>
              </ResponsiveContainer>
              </ChartContainer>
          ) : (
              <div className="flex min-h-[350px] flex-col items-center justify-center rounded-md border border-dashed py-12 text-center">
                  <BarChartIcon className="h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No Project Selected</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                      Please select a project from the dropdown to view its analytics.
                  </p>
              </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <LinkIcon />
            Traceability Matrix
          </CardTitle>
          <CardDescription>
            Mapping of test cases to their respective compliance standards for the selected project.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {selectedProjectId ? (
            <div className="overflow-hidden rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[150px]">Test Case ID</TableHead>
                    <TableHead>Test Case Title</TableHead>
                    <TableHead>Compliance Standards</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedProjectTestCases.length > 0 ? (
                    selectedProjectTestCases.map(tc => (
                      <TableRow key={tc.id}>
                        <TableCell className="font-mono text-sm">{tc.id}</TableCell>
                        <TableCell>{tc.title}</TableCell>
                        <TableCell>
                          {tc.complianceTags && tc.complianceTags.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {tc.complianceTags.map(tag => (
                                <Badge key={tag} variant="secondary">{tag}</Badge>
                              ))}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <AlertTriangle className="h-4 w-4 text-yellow-500" />
                              <span>No compliance tags</span>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="h-24 text-center">
                        No test cases found for this project.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex min-h-[200px] flex-col items-center justify-center rounded-md border border-dashed py-12 text-center">
              <LinkIcon className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No Project Selected</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Please select a project to view its traceability matrix.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
