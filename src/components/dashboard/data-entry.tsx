'use client';

import * as React from 'react';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import AddEnergyForm from './add-energy-form';

type DataEntryProps = {
  onDataAdded: () => void;
  userId: string;
};

export default function DataEntry({ onDataAdded, userId }: DataEntryProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleDataAdded = () => {
    onDataAdded();
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full" size="lg">
          <PlusCircle className="mr-2 h-5 w-5" />
          Add Energy Data
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Log New Energy Consumption</DialogTitle>
          <DialogDescription>
            Enter the details of your energy usage. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <AddEnergyForm onFormSubmit={handleDataAdded} userId={userId} />
      </DialogContent>
    </Dialog>
  );
}
