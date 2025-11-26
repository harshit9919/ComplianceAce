
'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from 'recharts';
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
import { useEffect, useState } from 'react';
import type { TestCase } from '@/lib/types';
import { mockTestCases } from '@/lib/data';

type ChartData = {
  status: string;
  count: number;
  fill: string;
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
} satisfies ChartConfig;

export default function AnalyticsPage() {
  const [chartData, setChartData] = useState<ChartData[]>([]);

  useEffect(() => {
    let allTestCases: TestCase[] = [...mockTestCases];
    try {
      const storedTcsString = sessionStorage.getItem('generatedTestCases');
      if (storedTcsString) {
        const generatedTcs: TestCase[] = JSON.parse(storedTcsString);
        const combinedTcs = [...generatedTcs, ...mockTestCases];
        allTestCases = Array.from(new Map(combinedTcs.map(tc => [tc.id, tc])).values());
      }
    } catch (e) {
      console.error('Failed to load test cases from sessionStorage', e);
    }

    const statusCounts = allTestCases.reduce(
      (acc, tc) => {
        acc[tc.status] = (acc[tc.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const data: ChartData[] = Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
      fill: `var(--color-${status.replace(/\s+/g, '')})`,
    }));

    setChartData(data);
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Test Case Status Overview</CardTitle>
        <CardDescription>
          A summary of all test cases by their current status.
        </CardDescription>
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
                    const chartColorKey = entry.status.replace(/\s+/g, '') as keyof typeof chartConfig;
                    const color = chartConfig[chartColorKey]?.color || 'hsl(var(--chart-1))';
                    return <rect key={entry.status} fill={color} />;
                  })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
