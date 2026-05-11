import mongoose, { Document, Schema, Types } from 'mongoose';

export type EventType = 'conference' | 'workshop' | 'cultural' | 'sports' | 'graduation';
export type EventStatus = 'planned' | 'open_registration' | 'ongoing' | 'completed' | 'cancelled';

export interface IResourceBooking {
  type: 'room' | 'equipment';
  resourceId: Types.ObjectId;
  bookedFrom: Date;
  bookedTo: Date;
}

export interface IEvent extends Document {
  title: string;
  description: string;
  type: EventType;
  startDate: Date;
  endDate: Date;
  location: string;
  capacity: number;
  registeredAttendees: Types.ObjectId[];
  organizer: Types.ObjectId;
  budget?: { allocated: number; spent: number };
  resources: IResourceBooking[];
  status: EventStatus;
  qrCode?: string;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ResourceBookingSchema = new Schema<IResourceBooking>(
  {
    type: { type: String, enum: ['room', 'equipment'], required: true },
    resourceId: { type: Schema.Types.ObjectId, ref: 'RoomResource', required: true },
    bookedFrom: { type: Date, required: true },
    bookedTo: { type: Date, required: true },
  },
  { _id: false }
);

const EventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    type: {
      type: String,
      enum: ['conference', 'workshop', 'cultural', 'sports', 'graduation'],
      required: true,
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    location: { type: String, required: true },
    capacity: { type: Number, required: true, min: 1 },
    registeredAttendees: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    organizer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    budget: {
      allocated: { type: Number, default: 0 },
      spent: { type: Number, default: 0 },
    },
    resources: [ResourceBookingSchema],
    status: {
      type: String,
      enum: ['planned', 'open_registration', 'ongoing', 'completed', 'cancelled'],
      default: 'planned',
    },
    qrCode: { type: String },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

EventSchema.index({ startDate: 1, status: 1 });

export const Event = mongoose.model<IEvent>('Event', EventSchema);
