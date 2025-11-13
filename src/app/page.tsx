'use client';

import * as React from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/lib/db';
import type { EnergyData } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import Header from '@/components/dashboard/header';
import StatsCards from '@/components/dashboard/stats-cards';
import EnergyChart from '@/components/dashboard/energy-chart';
import AiAssistant from '@/components/dashboard/ai-assistant';
import DataEntry from '@/components/dashboard/data-entry';
import ExportData from '@/components/dashboard/export-data';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const [energyData, setEnergyData] = React.useState<EnergyData[]>([]);
  const [loadingData, setLoadingData] = React.useState(true);
  
  // This is a placeholder. In a real app, you'd get this from user input or another source.
  const userId = 'anonymous';

  React.useEffect(() => {
    setLoadingData(true);
    const q = query(collection(db, 'energy_data'), where('userId', '==', userId));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const data: EnergyData[] = [];
      querySnapshot.forEach((doc) => {
        const docData = doc.data();
        data.push({
          id: doc.id,
          ...docData,
          date: docData.date.toDate(),
        } as EnergyData);
      });
      setEnergyData(data.sort((a, b) => b.date.getTime() - a.date.getTime()));
      setLoadingData(false);
    }, (error) => {
      console.error("Error fetching data: ", error);
      setLoadingData(false);
    });

    return () => unsubscribe();
  }, [userId]);

  const refetchData = () => {
    // onSnapshot already handles refetching, but this can be used for manual trigger if needed
  };

  return (
    <div className="flex flex-col min-h-screen bg-background font-body">
      <Header />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl w-full">
          {loadingData ? (
            <DashboardSkeleton />
          ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <StatsCards data={energyData} />
                <EnergyChart data={energyData} />
              </div>
              <div className="lg:col-span-1 space-y-6">
                <AiAssistant data={energyData} />
                <Card className="shadow-md">
                  <div className="p-6 flex flex-col space-y-4">
                    <DataEntry onDataAdded={refetchData} userId={userId} />
                    <ExportData data={energyData} />
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

const DashboardSkeleton = () => (
  <div className="grid gap-6 lg:grid-cols-3">
    <div className="lg:col-span-2 space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        <Skeleton className="h-36 rounded-lg" />
        <Skeleton className="h-36 rounded-lg" />
        <Skeleton className="h-36 rounded-lg" />
      </div>
      <Skeleton className="h-[450px] rounded-lg" />
    </div>
    <div className="lg:col-span-1 space-y-6">
      <Skeleton className="h-64 rounded-lg" />
      <Skeleton className="h-40 rounded-lg" />
    </div>
  </div>
);
