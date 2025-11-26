
'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';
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
  // Add keys for replacing spaces to match the fill logic, which are used by recharts
  UnderReview: { label: 'Under Review', color: 'hsl(var(--chart-2))' },
} satisfies ChartConfig;


export default function AnalyticsPage() {
  const [allTestCases, setAllTestCases] = useState<TestCase[]>([]);
  const [allDocuments, setAllDocuments] = useState<RequirementDocument[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  
  useEffect(() => {
     // Load documents from session storage and merge with mock data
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
    
    // Load test cases from session storage and merge with mock data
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

  const chartData = useMemo(() => {
    const relevantTestCases = selectedProjectId === 'all' 
      ? allTestCases
      : allTestCases.filter(tc => tc.documentId === selectedProjectId);

    const statusCounts = relevantTestCases.reduce(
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
  }, [allTestCases, selectedProjectId]);

  const selectedProject = useMemo(() => {
    if (selectedProjectId === 'all') return null;
    return allDocuments.find(doc => doc.id === selectedProjectId);
  }, [allDocuments, selectedProjectId]);

  return (
    <Card>
      <CardHeader className="items-center gap-4 sm:flex-row">
         <div className="flex-1">
          <CardTitle className="font-headline">Test Case Status Overview</CardTitle>
          <CardDescription>
            {selectedProject ? `A summary of test cases for "${selectedProject.title}".` : 'A summary of test cases across all projects.'}
          </CardDescription>
         </div>
         <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
            <SelectTrigger className="w-full sm:w-[240px]">
                <SelectValue placeholder="Select a project" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">All Projects</SelectItem>
                {allDocuments.map(doc => (
                    <SelectItem key={doc.id} value={doc.id}>{doc.title}</SelectItem>
                ))}
            </SelectContent>
         </Select>
      </CardHeader>
      <CardContent>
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
      </CardContent>
    </Card>
  );
}
