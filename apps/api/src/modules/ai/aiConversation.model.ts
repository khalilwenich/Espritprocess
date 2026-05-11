import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAIMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: Array<{ procedureId: string; title: string; url: string; relevanceScore: number }>;
  timestamp: Date;
}

export interface IAIConversation extends Document {
  user: Types.ObjectId;
  messages: IAIMessage[];
  feedback?: { helpful: boolean; comment?: string };
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AIMessageSchema = new Schema<IAIMessage>(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    sources: [
      {
        procedureId: String,
        title: String,
        url: String,
        relevanceScore: Number,
        _id: false,
      },
    ],
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const AIConversationSchema = new Schema<IAIConversation>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    messages: [AIMessageSchema],
    feedback: {
      helpful: { type: Boolean },
      comment: { type: String },
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

AIConversationSchema.index({ user: 1, createdAt: -1 });

export const AIConversation = mongoose.model<IAIConversation>(
  'AIConversation',
  AIConversationSchema
);
