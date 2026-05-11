import { Request, Response } from 'express';
import { authService } from './auth.service';
import { sendSuccess } from '../../utils/response';
import { config } from '../../config';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: config.env === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    const result = await authService.register(req.body);
    res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
    sendSuccess(res, { user: result.user, accessToken: result.accessToken }, 201);
  },

  async login(req: Request, res: Response): Promise<void> {
    const result = await authService.login(req.body);
    if (result.requires2FA) {
      res.status(200).json({ data: { requires2FA: true, userId: result.user._id } });
      return;
    }
    res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
    sendSuccess(res, { user: result.user, accessToken: result.accessToken });
  },

  async verify2FA(req: Request, res: Response): Promise<void> {
    const { userId, token } = req.body;
    const result = await authService.verify2FA(userId, token);
    res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
    sendSuccess(res, { user: result.user, accessToken: result.accessToken });
  },

  async setup2FA(req: Request, res: Response): Promise<void> {
    const result = await authService.setup2FA(req.user!._id);
    sendSuccess(res, result);
  },

  async enable2FA(req: Request, res: Response): Promise<void> {
    await authService.enable2FA(req.user!._id, req.body.token);
    sendSuccess(res, { message: '2FA enabled successfully' });
  },

  async refresh(req: Request, res: Response): Promise<void> {
    const token = req.cookies?.refreshToken ?? req.body.refreshToken;
    const device = req.headers['user-agent'] ?? 'unknown';
    const result = await authService.refreshTokens(token, device);
    res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
    sendSuccess(res, { accessToken: result.accessToken });
  },

  async logout(req: Request, res: Response): Promise<void> {
    const token = req.cookies?.refreshToken ?? req.body.refreshToken;
    if (token && req.user) {
      await authService.logout(req.user._id, token);
    }
    res.clearCookie('refreshToken');
    sendSuccess(res, { message: 'Logged out successfully' });
  },

  async logoutAll(req: Request, res: Response): Promise<void> {
    await authService.logoutAll(req.user!._id);
    res.clearCookie('refreshToken');
    sendSuccess(res, { message: 'All sessions terminated' });
  },

  async forgotPassword(req: Request, res: Response): Promise<void> {
    await authService.forgotPassword(req.body.email);
    sendSuccess(res, {
      message: 'If that email exists, a reset link has been sent',
    });
  },

  async resetPassword(req: Request, res: Response): Promise<void> {
    await authService.resetPassword(req.body.token, req.body.password);
    sendSuccess(res, { message: 'Password reset successfully' });
  },

  async changePassword(req: Request, res: Response): Promise<void> {
    await authService.changePassword(
      req.user!._id,
      req.body.currentPassword,
      req.body.newPassword
    );
    sendSuccess(res, { message: 'Password changed successfully' });
  },

  async me(req: Request, res: Response): Promise<void> {
    sendSuccess(res, { user: req.user });
  },
};
