import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatPrice = (price: number) =>
  `PKR ${price.toLocaleString('en-PK')}`;

export const categoryLabels: Record<string, string> = {
  'mehndi': 'Mehndi',
  'barat': 'Barat',
  'party-wear': 'Party Wear',
  'formal': 'Formal',
  'casual': 'Casual',
  'lehenga-choli': 'Lehenga Choli',
  'other': 'Other',
};

export const categoryEmojis: Record<string, string> = {
  'mehndi': '🌿',
  'barat': '👑',
  'party-wear': '🎉',
  'formal': '✨',
  'casual': '🌸',
  'lehenga-choli': '🌺',
  'other': '💫',
};
