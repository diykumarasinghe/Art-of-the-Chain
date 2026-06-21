export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  rating: number;
  isBestSeller: boolean;
  stock: number;
  status?: 'ACTIVE' | 'OUT_OF_STOCK' | 'HIDDEN' | 'CUSTOM_ONLY';
  isNewArrival?: boolean;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  customizationNotes?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  customizationNotes?: string;
}

export interface Order {
  id: string;
  _id?: string;
  orderId?: string;
  userId?: string;
  customer?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  lineItems?: OrderItem[];
  items: OrderItem[];
  customRequestTitle?: string;
  itemTitle?: string;
  title?: string;
  total?: number;
  quoteAmount?: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus?: string;
  payment?: any;
  paymentType?: 'ONLINE' | 'BANK_TRANSFER';
  paymentSlipUrl?: string;
  paymentVerifiedAt?: string;
  paymentReceiptNumber?: string;
  createdAt: string;
  updatedAt?: string;
  whatsappMessageSent: boolean;
  paymentVerified?: boolean;
  dollType?: string;
  colors?: string;
  accessories?: string;
  size?: string;
  specialNotes?: string;
  referenceImages?: string[];
  requestedDate?: string;
  district?: string;
  whatsappNumber?: string;
  rejectReason?: string;
  estimatedDeliveryDate?: string;
  deliveryCharge?: number;
  itemPrice?: number;
  assignedTo?: string;
  progress?: number;
  estimatedCompletionDate?: string;
  statusHistory?: {
    status: OrderStatus;
    changedAt: string;
    changedBy?: string;
    note?: string;
  }[];
}

export type OrderStatus =
  | 'PENDING_REVIEW'
  | 'QUOTE_SENT'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_COMPLETED'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'QUALITY_CHECK'
  | 'READY_FOR_PICKUP'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'REJECTED'
  | 'CANCELLED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
}

export interface NotificationItem {
  id: string;
  _id?: string;
  recipientId?: string;
  recipientRole: 'USER' | 'ADMIN';
  title: string;
  message: string;
  orderId?: string;
  type: string;
  read: boolean;
  createdAt: string;
  updatedAt?: string;
}
