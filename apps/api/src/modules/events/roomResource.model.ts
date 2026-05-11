import mongoose, { Document, Schema } from 'mongoose';

export interface IRoomResource extends Document {
  name: string;
  type: 'room' | 'equipment';
  capacity?: number;
  location: string;
  equipment: string[];
  isActive: boolean;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RoomResourceSchema = new Schema<IRoomResource>(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['room', 'equipment'], required: true },
    capacity: { type: Number },
    location: { type: String, required: true },
    equipment: [{ type: String }],
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const RoomResource = mongoose.model<IRoomResource>('RoomResource', RoomResourceSchema);
