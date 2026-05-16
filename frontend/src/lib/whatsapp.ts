import { CartItem } from '@/store/cartStore';

interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  postalCode?: string;
  notes?: string;
}

export const buildWhatsAppMessage = (
  customer: CustomerInfo,
  items: CartItem[],
  total: number,
  whatsappNumber: string
): string => {
  const lines: string[] = [];

  lines.push('🌸 *BOB & BLOSSOM — NEW ORDER* 🌸');
  lines.push('━━━━━━━━━━━━━━━━━━━━');
  lines.push('');
  lines.push('👤 *Customer Details*');
  lines.push(`Name: ${customer.name}`);
  lines.push(`Email: ${customer.email}`);
  lines.push(`Phone: ${customer.phone}`);
  lines.push(`City: ${customer.city}`);
  lines.push(`Address: ${customer.address}`);
  if (customer.postalCode) lines.push(`Postal Code: ${customer.postalCode}`);
  if (customer.notes) lines.push(`Notes: ${customer.notes}`);

  lines.push('');
  lines.push('━━━━━━━━━━━━━━━━━━━━');
  lines.push('🛍️ *Order Items*');
  lines.push('');

  items.forEach((item, idx) => {
    lines.push(`${idx + 1}. *${item.name}*`);
    lines.push(`   Size: ${item.size}`);
    lines.push(`   Color: ${item.color.name}`);
    lines.push(`   Qty: ${item.quantity}`);
    lines.push(`   Price: PKR ${(item.price * item.quantity).toLocaleString()}`);
    lines.push('');
  });

  lines.push('━━━━━━━━━━━━━━━━━━━━');
  lines.push(`💰 *Total: PKR ${total.toLocaleString()}*`);
  lines.push('');
  lines.push('_This order was placed via Bob & Blossom website._');

  const message = lines.join('\n');
  const encodedMessage = encodeURIComponent(message);
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');

  return `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
};

export const openWhatsApp = (url: string) => {
  window.open(url, '_blank', 'noopener,noreferrer');
};
