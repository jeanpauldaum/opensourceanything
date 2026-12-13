import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBillions(val: number): string {
  if (val >= 1000) {
    return `$${(val / 1000).toFixed(2)}T`;
  }
  if (val >= 10) {
    return `$${val.toFixed(0)}B`;
  }
  return `$${val.toFixed(1)}B`;
}

export function formatUsd(val: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(val);
}
