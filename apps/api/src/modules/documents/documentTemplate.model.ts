import mongoose, { Document, Schema, Types } from 'mongoose';

export type TemplateType = 'attestation' | 'convention' | 'pv' | 'certificate' | 'invoice';

export interface IDocumentTemplate extends Document {
  name: string;
  type: TemplateType;
  content: string;
  variables: string[];
  department: Types.ObjectId;
  createdBy: Types.ObjectId;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DocumentTemplateSchema = new Schema<IDocumentTemplate>(
  {
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['attestation', 'convention', 'pv', 'certificate', 'invoice'],
      required: true,
    },
    content: { type: String, required: true },
    variables: [{ type: String }],
    department: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const DocumentTemplate = mongoose.model<IDocumentTemplate>(
  'DocumentTemplate',
  DocumentTemplateSchema
);
