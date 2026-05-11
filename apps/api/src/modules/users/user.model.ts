import mongoose, { Document, Schema, Types } from 'mongoose';

export type UserRole =
  | 'student'
  | 'parent'
  | 'teacher'
  | 'pedagogical_manager'
  | 'admin_manager'
  | 'director'
  | 'supplier'
  | 'admin';

export type Language = 'fr' | 'ar' | 'en';

export interface IRefreshToken {
  token: string;
  device: string;
  expiresAt: Date;
}

export interface ISupplierProfile {
  companyName: string;
  fiscalId: string;
  contactInfo: string;
}

export interface IUser extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  department: Types.ObjectId | null;
  studentId?: string;
  classGroup?: Types.ObjectId;
  parentOf?: Types.ObjectId[];
  supplierProfile?: ISupplierProfile;
  preferredLanguage: Language;
  avatar?: string;
  isActive: boolean;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  lastLogin?: Date;
  refreshTokens: IRefreshToken[];
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  fullName: string;
}

const RefreshTokenSchema = new Schema<IRefreshToken>(
  {
    token: { type: String, required: true },
    device: { type: String, default: 'unknown' },
    expiresAt: { type: Date, required: true },
  },
  { _id: false }
);

const SupplierProfileSchema = new Schema<ISupplierProfile>(
  {
    companyName: { type: String },
    fiscalId: { type: String },
    contactInfo: { type: String },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, select: false },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    role: {
      type: String,
      enum: [
        'student',
        'parent',
        'teacher',
        'pedagogical_manager',
        'admin_manager',
        'director',
        'supplier',
        'admin',
      ],
      required: true,
      default: 'student',
    },
    department: { type: Schema.Types.ObjectId, ref: 'Department', default: null },
    studentId: { type: String, sparse: true },
    classGroup: { type: Schema.Types.ObjectId, ref: 'ClassGroup' },
    parentOf: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    supplierProfile: { type: SupplierProfileSchema },
    preferredLanguage: { type: String, enum: ['fr', 'ar', 'en'], default: 'fr' },
    avatar: { type: String },
    isActive: { type: Boolean, default: true },
    emailVerified: { type: Boolean, default: false },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false },
    lastLogin: { type: Date },
    refreshTokens: { type: [RefreshTokenSchema], default: [] },
    deletedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

UserSchema.virtual('fullName').get(function (this: IUser) {
  return `${this.firstName} ${this.lastName}`;
});

UserSchema.index({ role: 1, department: 1 });
UserSchema.index({ deletedAt: 1 });

export const User = mongoose.model<IUser>('User', UserSchema);
