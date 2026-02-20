import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('en-EU', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'GREEN':
      return 'text-green-700 bg-green-50 border-green-200';
    case 'AMBER':
      return 'text-amber-700 bg-amber-50 border-amber-200';
    case 'RED':
      return 'text-red-700 bg-red-50 border-red-200';
    default:
      return 'text-gray-700 bg-gray-50 border-gray-200';
  }
}

export function getStatusDot(status: string): string {
  switch (status) {
    case 'GREEN':
      return 'bg-green-500';
    case 'AMBER':
      return 'bg-amber-500';
    case 'RED':
      return 'bg-red-500';
    default:
      return 'bg-gray-400';
  }
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case 'GREEN':
      return 'Low Risk';
    case 'AMBER':
      return 'Moderate Risk';
    case 'RED':
      return 'High Risk';
    default:
      return 'Unknown';
  }
}

export function getWorkAllowedLabel(workAllowed: string): string {
  switch (workAllowed) {
    case 'YES':
      return 'Permitted';
    case 'NO':
      return 'Not Permitted';
    case 'CONDITIONAL':
      return 'Conditional';
    default:
      return workAllowed;
  }
}

export function getVisaTypeLabel(visaType: string): string {
  switch (visaType) {
    case 'NONE':
      return 'No Visa Required';
    case 'TOURIST':
      return 'Tourist Visa';
    case 'DNV':
      return 'Digital Nomad Visa';
    case 'OTHER':
      return 'Other Visa';
    default:
      return visaType;
  }
}

export function getIncomeBandLabel(band: string): string {
  switch (band) {
    case 'UNDER_2000':
      return 'Under €2,000/mo';
    case 'FROM_2000':
      return '€2,000 – €3,500/mo';
    case 'FROM_3500':
      return '€3,500 – €6,000/mo';
    case 'ABOVE_6000':
      return 'Over €6,000/mo';
    default:
      return band;
  }
}
