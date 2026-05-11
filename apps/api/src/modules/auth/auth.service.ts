import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { authenticator } from 'otplib';
import { User, IUser } from '../users/user.model';
import { ApiError } from '../../utils/apiError';
import { config } from '../../config';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/token';
import { RegisterDto, LoginDto } from './auth.validation';
import { getRedis } from '../../config/redis';
import { logger } from '../../utils/logger';

const RESET_TOKEN_TTL = 60 * 60; // 1 hour in seconds

export const authService = {
  async register(dto: RegisterDto): Promise<{ user: Partial<IUser>; accessToken: string; refreshToken: string }> {
    const existing = await User.findOne({ email: dto.email.toLowerCase() });
    if (existing) throw ApiError.conflict('Email already registered');

    const hashed = await bcrypt.hash(dto.password, config.security.bcryptRounds);

    const requires2FA = ['admin', 'director', 'admin_manager'].includes(dto.role);

    const user = await User.create({
      ...dto,
      email: dto.email.toLowerCase(),
      password: hashed,
      twoFactorEnabled: requires2FA,
    });

    const accessToken = signAccessToken({
      sub: String(user._id),
      role: user.role,
      email: user.email,
    });
    const refreshToken = signRefreshToken(user._id);

    await User.findByIdAndUpdate(user._id, {
      $push: {
        refreshTokens: {
          token: refreshToken,
          device: 'registration',
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      },
    });

    const { password: _, refreshTokens: __, ...safeUser } = user.toObject();
    return { user: safeUser, accessToken, refreshToken };
  },

  async login(
    dto: LoginDto
  ): Promise<{
    user: Partial<IUser>;
    accessToken: string;
    refreshToken: string;
    requires2FA?: boolean;
  }> {
    const user = await User.findOne({
      email: dto.email.toLowerCase(),
      deletedAt: null,
    }).select('+password +twoFactorSecret');

    if (!user) throw ApiError.unauthorized('Invalid email or password');
    if (!user.isActive) throw ApiError.unauthorized('Account is deactivated');

    const validPassword = await bcrypt.compare(dto.password, user.password);
    if (!validPassword) throw ApiError.unauthorized('Invalid email or password');

    if (user.twoFactorEnabled) {
      return {
        user: { _id: user._id, email: user.email } as Partial<IUser>,
        accessToken: '',
        refreshToken: '',
        requires2FA: true,
      };
    }

    return this.issueTokens(user, dto.device);
  },

  async verify2FA(
    userId: string,
    totpToken: string
  ): Promise<{ user: Partial<IUser>; accessToken: string; refreshToken: string }> {
    const user = await User.findById(userId).select('+twoFactorSecret');
    if (!user || !user.twoFactorSecret) throw ApiError.unauthorized('2FA not set up');

    const isValid = authenticator.verify({ token: totpToken, secret: user.twoFactorSecret });
    if (!isValid) throw ApiError.unauthorized('Invalid 2FA token');

    return this.issueTokens(user, 'totp');
  },

  async setup2FA(userId: string): Promise<{ secret: string; otpauthUrl: string }> {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found');

    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(user.email, 'ESPRIT Hub', secret);

    await User.findByIdAndUpdate(userId, { twoFactorSecret: secret });
    return { secret, otpauthUrl };
  },

  async enable2FA(userId: string, token: string): Promise<void> {
    const user = await User.findById(userId).select('+twoFactorSecret');
    if (!user?.twoFactorSecret) throw ApiError.badRequest('2FA not set up');

    const isValid = authenticator.verify({ token, secret: user.twoFactorSecret });
    if (!isValid) throw ApiError.unauthorized('Invalid TOTP token');

    await User.findByIdAndUpdate(userId, { twoFactorEnabled: true });
  },

  async refreshTokens(
    token: string,
    device: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    let payload: { sub: string };
    try {
      payload = verifyRefreshToken(token);
    } catch {
      throw ApiError.unauthorized('Invalid refresh token');
    }

    const user = await User.findById(payload.sub).select('+refreshTokens');
    if (!user) throw ApiError.unauthorized('User not found');

    const storedToken = user.refreshTokens.find((rt) => rt.token === token);
    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw ApiError.unauthorized('Refresh token expired or revoked');
    }

    const newAccessToken = signAccessToken({
      sub: String(user._id),
      role: user.role,
      email: user.email,
    });
    const newRefreshToken = signRefreshToken(user._id);

    await User.findByIdAndUpdate(user._id, {
      $pull: { refreshTokens: { token } },
      $push: {
        refreshTokens: {
          token: newRefreshToken,
          device,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      },
      lastLogin: new Date(),
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  },

  async logout(userId: string, refreshToken: string): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $pull: { refreshTokens: { token: refreshToken } },
    });
  },

  async logoutAll(userId: string): Promise<void> {
    await User.findByIdAndUpdate(userId, { $set: { refreshTokens: [] } });
  },

  async forgotPassword(email: string): Promise<void> {
    const user = await User.findOne({ email: email.toLowerCase(), deletedAt: null });
    if (!user) return; // Silent — don't reveal whether email exists

    const token = crypto.randomBytes(32).toString('hex');
    const redis = getRedis();
    await redis.setex(`reset:${token}`, RESET_TOKEN_TTL, String(user._id));

    // Email is sent via BullMQ job — imported at the job layer to avoid circular deps
    logger.info(`Password reset token generated for ${email}`);
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const redis = getRedis();
    const userId = await redis.get(`reset:${token}`);
    if (!userId) throw ApiError.badRequest('Reset token is invalid or expired');

    const hashed = await bcrypt.hash(newPassword, config.security.bcryptRounds);
    await User.findByIdAndUpdate(userId, {
      password: hashed,
      $set: { refreshTokens: [] },
    });
    await redis.del(`reset:${token}`);
  },

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await User.findById(userId).select('+password');
    if (!user) throw ApiError.notFound('User not found');

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) throw ApiError.unauthorized('Current password is incorrect');

    const hashed = await bcrypt.hash(newPassword, config.security.bcryptRounds);
    await User.findByIdAndUpdate(userId, {
      password: hashed,
      $set: { refreshTokens: [] },
    });
  },

  async issueTokens(
    user: IUser,
    device: string
  ): Promise<{ user: Partial<IUser>; accessToken: string; refreshToken: string }> {
    const accessToken = signAccessToken({
      sub: String(user._id),
      role: user.role,
      email: user.email,
    });
    const refreshToken = signRefreshToken(user._id);

    const sevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Keep max 5 refresh tokens per user (multi-device)
    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      {
        $push: {
          refreshTokens: {
            $each: [{ token: refreshToken, device, expiresAt: sevenDays }],
            $slice: -5,
          },
        },
        lastLogin: new Date(),
      },
      { new: true }
    );

    const { password: _, refreshTokens: __, twoFactorSecret: ___, ...safeUser } =
      (updatedUser ?? user).toObject();
    return { user: safeUser, accessToken, refreshToken };
  },
};
