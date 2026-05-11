import { z } from 'zod';

const phoneRegex = /^\+216[0-9]{8}$/;

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character'),
  firstName: z.string().min(2).max(50).trim(),
  lastName: z.string().min(2).max(50).trim(),
  phone: z.string().regex(phoneRegex, 'Phone must be in Tunisian format (+216XXXXXXXX)').optional().or(z.literal('')),
  role: z.enum([
    'student',
    'parent',
    'teacher',
    'pedagogical_manager',
    'admin_manager',
    'director',
    'supplier',
  ]),
  preferredLanguage: z.enum(['fr', 'ar', 'en']).default('fr'),
  studentId: z.string().optional(),
  supplierProfile: z
    .object({
      companyName: z.string(),
      fiscalId: z.string(),
      contactInfo: z.string(),
    })
    .optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  device: z.string().optional().default('unknown'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[0-9]/, 'Must contain number')
    .regex(/[^a-zA-Z0-9]/, 'Must contain special character'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z
    .string()
    .min(10)
    .regex(/[A-Z]/)
    .regex(/[0-9]/)
    .regex(/[^a-zA-Z0-9]/),
});

export const verify2FASchema = z.object({
  token: z.string().length(6, 'TOTP token must be 6 digits'),
});

export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
