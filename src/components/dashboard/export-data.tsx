'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { EnergyData } from '@/lib/types';
import { format } from 'date-fns';

type ExportDataProps = {
  data: EnergyData[];
};

export default function ExportData({ data }: ExportDataProps) {
  const { toast } = useToast();

  const handleExport = () => {
    if (data.length === 0) {
      toast({
        title: 'No Data to Export',
        description: 'Please add some energy data before exporting.',
        variant: 'destructive',
      });
      return;
    }

    const headers = ['Date', 'Type', 'Amount', 'Unit', 'Renewable'];
    const units: Record<string, string> = {
      electricity: 'kWh',
      gas: 'm³',
      fuel: 'L',
    };

    const csvRows = [
      headers.join(','),
      ...data.map((row) =>
        [
          format(row.date, 'yyyy-MM-dd'),
          row.type,
          row.amount,
          units[row.type],
          row.isRenewable,
        ].join(',')
      ),
    ];

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `ecosense_data_${format(new Date(), 'yyyyMMdd')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <Button variant="outline" className="w-full" size="lg" onClick={handleExport}>
      <Download className="mr-2 h-5 w-5" />
      Export Data to CSV
    </Button>
  );
}
