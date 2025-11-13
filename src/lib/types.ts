export type EnergyType = 'electricity' | 'gas' | 'fuel';

export type EnergyData = {
  id: string;
  userId: string;
  type: EnergyType;
  amount: number;
  date: Date;
  isRenewable: boolean;
};
