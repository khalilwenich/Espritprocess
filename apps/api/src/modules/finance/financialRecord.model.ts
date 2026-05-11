import mongoose, { Document, Schema, Types } from 'mongoose';

export type FinancialType = 'tuition' | 'invoice' | 'payment' | 'refund';
export type FinancialStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';

export interface IFinancialRecord extends Document {
  user: Types.ObjectId;
  type: FinancialType;
  amount: number;
  currency: 'TND';
  status: FinancialStatus;
  dueDate: Date;
  paidAt?: Date;
  reference: string;
  attachments: string[];
  description?: string;
  department?: Types.ObjectId;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const FinancialRecordSchema = new Schema<IFinancialRecord>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['tuition', 'invoice', 'payment', 'refund'],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'TND', enum: ['TND'] },
    status: {
      type: String,
      enum: ['pending', 'paid', 'overdue', 'cancelled'],
      default: 'pending',
    },
    dueDate: { type: Date, required: true },
    paidAt: { type: Date },
    reference: { type: String, required: true, unique: true },
    attachments: [{ type: String }],
    description: { type: String },
    department: { type: Schema.Types.ObjectId, ref: 'Department' },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

FinancialRecordSchema.index({ user: 1, status: 1 });
FinancialRecordSchema.index({ reference: 1 });

export const FinancialRecord = mongoose.model<IFinancialRecord>(
  'FinancialRecord',
  FinancialRecordSchema
);
