import { Schema, model, Document } from 'mongoose';

export interface INotificationLog extends Document {
  recipient: string;
  type: 'WHATSAPP' | 'EMAIL';
  orderId?: string;
  subject?: string;
  content: string;
  status: 'SENT' | 'FAILED';
  createdAt: Date;
}

const NotificationLogSchema = new Schema<INotificationLog>(
  {
    recipient: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['WHATSAPP', 'EMAIL'],
      required: true,
    },
    orderId: {
      type: String,
    },
    subject: {
      type: String,
    },
    content: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['SENT', 'FAILED'],
      default: 'SENT',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const NotificationLog = model<INotificationLog>('NotificationLog', NotificationLogSchema);
