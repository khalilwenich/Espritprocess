import jwt from 'jsonwebtoken';
import { config } from '../config';
import { Types } from 'mongoose';

export interface JwtPayload {
  sub: string;
  role: string;
  email: string;
  iat?: number;
  exp?: number;
}

export const signAccessToken = (payload: Omit<JwtPayload, 'iat' | 'exp'>): string =>
  jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });

export const signRefreshToken = (userId: string | Types.ObjectId): string =>
  jwt.sign({ sub: String(userId) }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });

export const verifyAccessToken = (token: string): JwtPayload =>
  jwt.verify(token, config.jwt.secret) as JwtPayload;

export const verifyRefreshToken = (token: string): { sub: string } =>
  jwt.verify(token, config.jwt.refreshSecret) as { sub: string };
