import { Order } from '../types';

export const SAMPLE_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    customerName: 'Sarah Perera',
    customerEmail: 'sarah@example.com',
    customerPhone: '+94767270603',
    shippingAddress: 'No. 45, Flower Road, Colombo 03, Sri Lanka',
    items: [
      {
        productId: 'p-14',
        name: 'Pink Graduation Teddy Bear',
        price: 4499,
        quantity: 1,
        imageUrl: '/products/pink-graduation-bear.jpeg',
        customizationNotes: 'Sash color: Royal Blue, Cap color: Black',
      },
      {
        productId: 'p-7',
        name: 'Eternal Pastel Flower Bouquet',
        price: 3999,
        quantity: 2,
        imageUrl: '/products/flower-bouquet.jpeg',
      },
    ],
    totalAmount: 12497,
    status: 'DELIVERED',
    createdAt: '2026-06-10T14:30:00Z',
    whatsappMessageSent: true,
  },
  {
    id: 'ord-1002',
    customerName: 'Dilshan Silva',
    customerEmail: 'dilshan@example.com',
    customerPhone: '+94769876543',
    shippingAddress: '12/1, Kandy Road, Kadawatha, Sri Lanka',
    items: [
      {
        productId: 'p-3',
        name: 'Custom Mini-Me Couple',
        price: 9499,
        quantity: 1,
        imageUrl: '/products/couple-mini.jpeg',
        customizationNotes: 'Sending photo reference via WhatsApp - blonde hair, hoodie and jeans.',
      },
    ],
    totalAmount: 9499,
    status: 'PROCESSING',
    createdAt: '2026-06-14T09:15:00Z',
    whatsappMessageSent: true,
  },
  {
    id: 'ord-1003',
    customerName: 'Jane Doe',
    customerEmail: 'jane@example.com',
    customerPhone: '+94714567890',
    shippingAddress: 'Hill House, Primrose Gardens, Kandy, Sri Lanka',
    items: [
      {
        productId: 'p-9',
        name: 'Bunny Carrot Key Tag',
        price: 899,
        quantity: 3,
        imageUrl: '/products/bunny-carrot-keychain.jpeg',
      },
    ],
    totalAmount: 2697,
    status: 'PENDING_REVIEW',
    createdAt: '2026-06-16T10:00:00Z',
    whatsappMessageSent: false,
  },
];
