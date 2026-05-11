import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JwtPayload } from '../utils/token';
import { ApiError } from '../utils/apiError';
import { User } from '../modules/users/user.model';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload & { _id: string };
    }
  }
}

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return next(ApiError.unauthorized('Missing or invalid authorization header'));
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).select('-password -refreshTokens').lean();

    if (!user || !user.isActive || user.deletedAt) {
      return next(ApiError.unauthorized('User account is inactive or deleted'));
    }

    req.user = { ...payload, _id: String(user._id) };
    next();
  } catch {
    next(ApiError.unauthorized('Invalid or expired access token'));
  }
};

export const optionalAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return next();

  const token = authHeader.slice(7);
  try {
    const payload = verifyAccessToken(token);
    req.user = { ...payload, _id: payload.sub };
  } catch {
    // Non-blocking — unauthenticated access allowed
  }
  next();
};
