'use client';

import * as React from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { EnergyData } from '@/lib/types';
import { format, startOfWeek, startOfMonth, getWeek, getMonth, getYear } from 'date-fns';

type EnergyChartProps = {
  data: EnergyData[];
};

type ChartData = {
  name: string;
  renewable: number;
  nonRenewable: number;
};

const processData = (data: EnergyData[], timeRange: 'daily' | 'weekly' | 'monthly'): ChartData[] => {
  const aggregated: { [key: string]: { renewable: number; nonRenewable: number } } = {};

  data.forEach((entry) => {
    let key = '';
    const date = new Date(entry.date);
    if (timeRange === 'daily') {
      key = format(date, 'MMM d');
    } else if (timeRange === 'weekly') {
      const week = getWeek(date);
      const year = getYear(date);
      key = `W${week} '${year.toString().slice(-2)}`;
    } else { // monthly
      key = format(date, 'MMM yyyy');
    }

    if (!aggregated[key]) {
      aggregated[key] = { renewable: 0, nonRenewable: 0 };
    }

    if (entry.isRenewable) {
      aggregated[key].renewable += entry.amount;
    } else {
      aggregated[key].nonRenewable += entry.amount;
    }
  });

  const chartData = Object.keys(aggregated).map((key) => ({
    name: key,
    renewable: parseFloat(aggregated[key].renewable.toFixed(2)),
    nonRenewable: parseFloat(aggregated[key].nonRenewable.toFixed(2)),
  }));
  
  // For daily, we might want to show last 7 days. For weekly last 8 weeks etc.
  const sliceCount = timeRange === 'daily' ? 7 : timeRange === 'weekly' ? 8 : 12;

  return chartData.reverse().slice(0, sliceCount).reverse();
};

export default function EnergyChart({ data }: EnergyChartProps) {
  const [timeRange, setTimeRange] = React.useState<'daily' | 'weekly' | 'monthly'>('daily');

  const chartData = React.useMemo(() => processData(data, timeRange), [data, timeRange]);

  const chartConfig = {
    renewable: {
      label: 'Renewable',
      color: 'hsl(var(--chart-1))',
    },
    nonRenewable: {
      label: 'Non-Renewable',
      color: 'hsl(var(--chart-2))',
    },
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="text-2xl font-headline">Energy Consumption Overview</CardTitle>
                <CardDescription>Renewable vs. Non-Renewable sources</CardDescription>
            </div>
            <Tabs value={timeRange} onValueChange={(value) => setTimeRange(value as any)} className="space-x-1">
                <TabsList>
                <TabsTrigger value="daily">Daily</TabsTrigger>
                <TabsTrigger value="weekly">Weekly</TabsTrigger>
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
                </TabsList>
            </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[350px] w-full">
          <BarChart accessibilityLayer data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="name"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value}
            />
            <YAxis />
            <Tooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Bar dataKey="renewable" stackId="a" fill="var(--color-renewable)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="nonRenewable" stackId="a" fill="var(--color-nonRenewable)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
