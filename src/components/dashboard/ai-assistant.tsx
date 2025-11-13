'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, Terminal } from 'lucide-react';
import type { EnergyData } from '@/lib/types';
import { getAiSuggestions } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';

type AiAssistantProps = {
  data: EnergyData[];
};

export default function AiAssistant({ data }: AiAssistantProps) {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);
  const [suggestion, setSuggestion] = React.useState<string | null>(null);
  const [location, setLocation] = React.useState('');

  const handleGetSuggestions = async () => {
    if (!location) {
      toast({
        title: 'Location required',
        description: 'Please enter your location for tailored suggestions.',
        variant: 'destructive',
      });
      return;
    }
    setLoading(true);
    setSuggestion(null);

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

    if (totals.grandTotal === 0) {
      toast({
        title: 'Not enough data',
        description: 'Please add some energy consumption data first.',
        variant: 'destructive',
      });
      setLoading(false);
      return;
    }

    const renewablePercentage = (totals.renewableTotal / totals.grandTotal) * 100;
    
    const input = {
      electricityUsage: totals.electricity,
      gasUsage: totals.gas,
      fuelUsage: totals.fuel,
      renewableEnergyPercentage: renewablePercentage,
      location: location,
    };

    const result = await getAiSuggestions(input);
    if ('error' in result) {
      toast({
        title: 'AI Assistant Error',
        description: result.error,
        variant: 'destructive',
      });
    } else {
      setSuggestion(result.suggestions);
    }
    setLoading(false);
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <div className="flex items-center gap-4">
            <div className="bg-primary/20 p-3 rounded-full">
                <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div>
                <CardTitle className="text-2xl font-headline">AI Energy Assistant</CardTitle>
                <CardDescription>Get smart tips to reduce your consumption.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading && (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}

        {suggestion && (
          <Alert>
            <Terminal className="h-4 w-4" />
            <AlertTitle>Personalized Suggestions</AlertTitle>
            <AlertDescription className="whitespace-pre-wrap font-body">
              {suggestion}
            </AlertDescription>
          </Alert>
        )}

        {!loading && !suggestion && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Enter your location and click the button to analyze your energy usage and receive personalized, AI-powered recommendations.
            </p>
            <div>
                <Label htmlFor='location' className='mb-1'>Your Location (e.g. city, country)</Label>
                <Textarea 
                    id='location'
                    placeholder="e.g. San Francisco, USA"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                />
            </div>
          </div>
        )}

        <Button onClick={handleGetSuggestions} disabled={loading} className="w-full" size="lg">
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-5 w-5" />
              {suggestion ? 'Generate New Tips' : 'Get Smart Tips'}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
