'use client';

import { Zap, Flame, Fuel, Leaf } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { EnergyData, EnergyType } from '@/lib/types';
import * as React from 'react';

type StatsCardsProps = {
  data: EnergyData[];
};

const iconMap: Record<EnergyType, React.ElementType> = {
  electricity: Zap,
  gas: Flame,
  fuel: Fuel,
};

const unitMap: Record<EnergyType, string> = {
  electricity: 'kWh',
  gas: 'm³',
  fuel: 'L',
};

export default function StatsCards({ data }: StatsCardsProps) {
  const stats = React.useMemo(() => {
    const totals = data.reduce(
      (acc, entry) => {
        acc[entry.type] = (acc[entry.type] || 0) + entry.amount;
        if (entry.isRenewable) {
          acc.renewableTotal += entry.amount;
        }
        acc.grandTotal += entry.amount;
        return acc;
      },
      { electricity: 0, gas: 0, fuel: 0, renewableTotal: 0, grandTotal: 0 }
    );

    const renewablePercentage = totals.grandTotal > 0 ? (totals.renewableTotal / totals.grandTotal) * 100 : 0;

    return [
      {
        title: 'Electricity',
        value: totals.electricity.toFixed(2),
        unit: unitMap.electricity,
        icon: iconMap.electricity,
        type: 'electricity' as EnergyType,
      },
      {
        title: 'Gas',
        value: totals.gas.toFixed(2),
        unit: unitMap.gas,
        icon: iconMap.gas,
        type: 'gas' as EnergyType,
      },
      {
        title: 'Fuel',
        value: totals.fuel.toFixed(2),
        unit: unitMap.fuel,
        icon: iconMap.fuel,
        type: 'fuel' as EnergyType,
      },
      {
        title: 'Renewable',
        value: renewablePercentage.toFixed(1),
        unit: '%',
        icon: Leaf,
        type: 'renewable',
      },
    ];
  }, [data]);

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="shadow-md transition-all hover:shadow-lg hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-medium">{stat.title}</CardTitle>
            <stat.icon className="h-6 w-6 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stat.value}
              <span className="text-xl font-medium text-muted-foreground ml-1">{stat.unit}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
