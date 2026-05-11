import mongoose, { Document, Schema, Types } from 'mongoose';

export type NotificationType =
  | 'procedure_action_needed'
  | 'document_ready'
  | 'message'
  | 'event_reminder'
  | 'system';

export type NotificationChannel = 'in_app' | 'email' | 'sms';

export interface INotification extends Document {
  recipient: Types.ObjectId;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  channels: NotificationChannel[];
  read: boolean;
  readAt?: Date;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: [
        'procedure_action_needed',
        'document_ready',
        'message',
        'event_reminder',
        'system',
      ],
      required: true,
    },
    title: { type: String, required: true },
    body: { type: String, required: true },
    link: { type: String },
    channels: {
      type: [String],
      enum: ['in_app', 'email', 'sms'],
      default: ['in_app'],
    },
    read: { type: Boolean, default: false },
    readAt: { type: Date },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

NotificationSchema.index({ recipient: 1, read: 1 });
NotificationSchema.index({ createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
