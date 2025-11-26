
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
import { Button } from '@/components/ui/button';
import { useEffect, useState, useMemo, useRef } from 'react';
import type { TestCase, RequirementDocument } from '@/lib/types';
import { mockTestCases, mockDocuments } from '@/lib/data';
import { BarChartIcon, Link as LinkIcon, AlertTriangle, Download, Loader2, CheckCircle, FileText, Activity } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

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
  const [isDownloading, setIsDownloading] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);
  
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

  const stats = useMemo(() => {
    const statusCounts = {
      Generated: 0,
      'Under Review': 0,
      Approved: 0,
    };
    let withCompliance = 0;
    let withoutCompliance = 0;

    selectedProjectTestCases.forEach(tc => {
      statusCounts[tc.status] = (statusCounts[tc.status] || 0) + 1;
      if (tc.complianceTags && tc.complianceTags.length > 0) {
        withCompliance++;
      } else {
        withoutCompliance++;
      }
    });

    return {
      total: selectedProjectTestCases.length,
      statusCounts,
      withCompliance,
      withoutCompliance,
    };
  }, [selectedProjectTestCases]);
  
  const chartData: ChartData[] = useMemo(() => {
    return Object.entries(stats.statusCounts).map(([status, count]) => ({
      status,
      count,
    }));
  }, [stats.statusCounts]);

  const selectedProject = useMemo(() => {
    if (!selectedProjectId) return null;
    return allDocuments.find(doc => doc.id === selectedProjectId);
  }, [allDocuments, selectedProjectId]);

  const handleDownloadReport = async () => {
    if (!reportRef.current || !selectedProject) return;

    setIsDownloading(true);
    try {
        const canvas = await html2canvas(reportRef.current, {
            scale: 2,
            useCORS: true,
            backgroundColor: null,
            onclone: (document) => {
              // Ensure the background color is applied for the canvas capture
              const clonedElement = document.querySelector('.report-container');
              if (clonedElement) {
                (clonedElement as HTMLElement).style.backgroundColor = 'hsl(var(--background))';
              }
            }
        });
        const imgData = canvas.toDataURL('image/png');
        
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = imgWidth / imgHeight;

        let finalImgWidth = pdfWidth - 20;
        let finalImgHeight = finalImgWidth / ratio;
        
        if (finalImgHeight > pdfHeight - 40) { // Add more margin for title
            finalImgHeight = pdfHeight - 40;
            finalImgWidth = finalImgHeight * ratio;
        }

        const x = (pdfWidth - finalImgWidth) / 2;
        const y = 25; // top margin for image

        // Add Title and Date
        pdf.setFontSize(22);
        pdf.setFont("helvetica", "bold");
        pdf.text(`Analytics Report: ${selectedProject.title}`, pdfWidth / 2, 15, { align: 'center' });

        pdf.setFontSize(10);
        pdf.setFont("helvetica", "normal");
        pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pdfWidth / 2, 20, { align: 'center' });
        
        pdf.addImage(imgData, 'PNG', x, y, finalImgWidth, finalImgHeight);
        pdf.save(`Analytics-Report-${selectedProject.title.replace(/\s/g, '_')}.pdf`);
    } catch (error) {
        console.error("Failed to generate PDF", error);
    } finally {
        setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="items-center gap-4 sm:flex-row">
           <div className="flex-1">
            <CardTitle className="font-headline">Test Case Analytics</CardTitle>
            <CardDescription>
              {selectedProject ? `Showing analytics for project "${selectedProject.title}".` : 'Select a project to view its analytics.'}
            </CardDescription>
           </div>
           <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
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
            <Button onClick={handleDownloadReport} disabled={!selectedProjectId || isDownloading}>
                {isDownloading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Download className="mr-2 h-4 w-4" />
                )}
                {isDownloading ? "Downloading..." : "Download Report"}
            </Button>
           </div>
        </CardHeader>
        <CardContent>
          {!selectedProjectId ? (
              <div className="flex min-h-[450px] flex-col items-center justify-center rounded-md border border-dashed py-12 text-center">
                  <BarChartIcon className="h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No Project Selected</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                      Please select a project from the dropdown to view its analytics.
                  </p>
              </div>
          ) : (
             <div ref={reportRef} className="space-y-6 bg-background p-4 rounded-lg report-container">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <Card>
                      <CardHeader>
                          <CardTitle>Report Summary</CardTitle>
                          <CardDescription>Key metrics for the selected project.</CardDescription>
                      </CardHeader>
                      <CardContent className="grid gap-4 text-sm">
                          <div className="flex items-center justify-between">
                              <span className="flex items-center gap-2 text-muted-foreground"><FileText className="h-4 w-4"/>Total Test Cases</span>
                              <span className="font-bold text-lg">{stats.total}</span>
                          </div>
                          <div className="flex items-center justify-between">
                              <span className="flex items-center gap-2 text-muted-foreground"><Activity className="h-4 w-4 text-blue-500"/>Generated</span>
                              <span>{stats.statusCounts.Generated}</span>
                          </div>
                          <div className="flex items-center justify-between">
                              <span className="flex items-center gap-2 text-muted-foreground"><Activity className="h-4 w-4 text-yellow-500"/>Under Review</span>
                              <span>{stats.statusCounts['Under Review']}</span>
                          </div>
                          <div className="flex items-center justify-between">
                              <span className="flex items-center gap-2 text-muted-foreground"><Activity className="h-4 w-4 text-green-500"/>Approved</span>
                              <span>{stats.statusCounts.Approved}</span>
                          </div>
                          <div className="flex items-center justify-between">
                              <span className="flex items-center gap-2 text-muted-foreground"><CheckCircle className="h-4 w-4 text-green-500"/>With Compliance Tags</span>
                              <span>{stats.withCompliance}</span>
                          </div>
                          <div className="flex items-center justify-between">
                              <span className="flex items-center gap-2 text-muted-foreground"><AlertTriangle className="h-4 w-4 text-red-500"/>Without Compliance Tags</span>
                              <span className="font-bold">{stats.withoutCompliance}</span>
                          </div>
                      </CardContent>
                  </Card>
                  <Card>
                      <CardHeader>
                          <CardTitle>Test Case Status Overview</CardTitle>
                      </CardHeader>
                      <CardContent>
                          <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
                          <ResponsiveContainer width="100%" height={250}>
                              <BarChart data={chartData} accessibilityLayer margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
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
                </div>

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
                    </CardContent>
                </Card>
             </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
