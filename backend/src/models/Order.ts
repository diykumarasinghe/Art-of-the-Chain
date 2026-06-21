import { Schema, model, Types } from 'mongoose';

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

export interface ICustomOrder {
  dollType: string;
  color: string;
  accessories: string;
  size: string;
  referenceImages: string[];
  specialRequests?: string;
  preferredDeliveryDate: Date;
  whatsappNumber: string;
}

export interface IDelivery {
  address: string;
  district: string;
  courierName?: string;
  trackingNumber?: string;
}

export interface IPricing {
  itemPrice?: number;
  deliveryCharge?: number;
  totalPrice?: number;
}

export interface IPayment {
  stripeSessionId?: string;
  paymentIntentId?: string;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED';
  paymentStatus?: 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED';
  paymentType?: 'ONLINE' | 'BANK_TRANSFER';
  paymentSlipUrl?: string;
  paymentVerifiedAt?: Date;
  paymentReceiptNumber?: string;
}

export interface IStatusHistory {
  status: OrderStatus;
  changedAt: Date;
  changedBy?: Types.ObjectId;
  note?: string;
}

export interface IOrderDocument {
  _id: Types.ObjectId;
  orderId: string;
  userId: Types.ObjectId;
  customOrder: ICustomOrder;
  delivery: IDelivery;
  pricing: IPricing;
  payment: IPayment;
  status: OrderStatus;
  rejectReason?: string;
  adminNotes?: string;
  progressPhotos: string[];
  quoteExpiresAt?: Date;
  assignedTo?: string;
  progress?: number;
  estimatedCompletionDate?: Date;
  statusHistory: IStatusHistory[];
  createdAt: Date;
  updatedAt: Date;
}

const CustomOrderSchema = new Schema<ICustomOrder>({
  dollType: { type: String, required: true },
  color: { type: String, required: true },
  accessories: { type: String, required: true },
  size: { type: String, required: true },
  referenceImages: { 
    type: [String], 
    validate: [
      (val: string[]) => val.length <= 3, 
      'Maximum of 3 reference images allowed'
    ],
    default: []
  },
  specialRequests: { type: String },
  preferredDeliveryDate: { type: Date, required: true },
  whatsappNumber: { type: String, required: true }
}, { _id: false });

const DeliverySchema = new Schema<IDelivery>({
  address: { type: String, required: true },
  district: { type: String, required: true },
  courierName: { type: String },
  trackingNumber: { type: String }
}, { _id: false });

const PricingSchema = new Schema<IPricing>({
  itemPrice: { type: Number },
  deliveryCharge: { type: Number },
  totalPrice: { type: Number }
}, { _id: false });

const PaymentSchema = new Schema<IPayment>({
  stripeSessionId: { type: String },
  paymentIntentId: { type: String },
  status: { 
    type: String, 
    enum: ['PENDING', 'PAID', 'FAILED', 'CANCELLED'], 
    default: 'PENDING' 
  },
  paymentStatus: {
    type: String,
    enum: ['PENDING', 'PAID', 'FAILED', 'CANCELLED'],
    default: 'PENDING'
  },
  paymentType: {
    type: String,
    enum: ['ONLINE', 'BANK_TRANSFER']
  },
  paymentSlipUrl: { type: String },
  paymentVerifiedAt: { type: Date },
  paymentReceiptNumber: { type: String }
}, { _id: false });

const OrderSchema = new Schema<IOrderDocument>({
  orderId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  userId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  customOrder: { 
    type: CustomOrderSchema, 
    required: true 
  },
  delivery: { 
    type: DeliverySchema, 
    required: true 
  },
  pricing: { 
    type: PricingSchema, 
    default: {} 
  },
  payment: { 
    type: PaymentSchema, 
    default: { status: 'PENDING' } 
  },
  status: {
    type: String,
    enum: [
      'PENDING_REVIEW',
      'QUOTE_SENT',
      'PAYMENT_PENDING',
      'PAYMENT_COMPLETED',
      'CONFIRMED',
      'PROCESSING',
      'QUALITY_CHECK',
      'READY_FOR_PICKUP',
      'DISPATCHED',
      'DELIVERED',
      'REJECTED',
      'CANCELLED'
    ],
    default: 'PENDING_REVIEW'
  },
  rejectReason: { type: String },
  adminNotes: { type: String },
  progressPhotos: { type: [String], default: [] },
  quoteExpiresAt: { type: Date },
  assignedTo: { type: String, default: 'Unassigned' },
  progress: { type: Number, default: 0 },
  estimatedCompletionDate: { type: Date },
  statusHistory: [
    {
      status: { type: String, required: true },
      changedAt: { type: Date, required: true, default: Date.now },
      changedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      note: { type: String }
    }
  ]
}, {
  timestamps: true
});

export const Order = model<IOrderDocument>('Order', OrderSchema);
