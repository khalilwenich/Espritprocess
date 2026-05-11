import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authController } from './auth.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  verify2FASchema,
  refreshTokenSchema,
} from './auth.validation';
import { config } from '../../config';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: config.security.rateLimitWindowMs,
  max: config.security.loginRateLimitMax,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many login attempts. Try again later.' } },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', validate(registerSchema), asyncHandler(authController.register));
router.post('/login', loginLimiter, validate(loginSchema), asyncHandler(authController.login));
router.post('/2fa/verify', asyncHandler(authController.verify2FA));
router.post('/refresh', asyncHandler(authController.refresh));
router.post('/logout', authenticate, asyncHandler(authController.logout));
router.post('/logout-all', authenticate, asyncHandler(authController.logoutAll));
router.post('/forgot-password', validate(forgotPasswordSchema), asyncHandler(authController.forgotPassword));
router.post('/reset-password', validate(resetPasswordSchema), asyncHandler(authController.resetPassword));
router.post('/change-password', authenticate, validate(changePasswordSchema), asyncHandler(authController.changePassword));
router.get('/me', authenticate, asyncHandler(authController.me));
router.post('/2fa/setup', authenticate, asyncHandler(authController.setup2FA));
router.post('/2fa/enable', authenticate, validate(verify2FASchema), asyncHandler(authController.enable2FA));

export default router;
