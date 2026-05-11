import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/apiError';
import { UserRole } from '../modules/users/user.model';

export const requireRole =
  (...allowedRoles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!allowedRoles.includes(req.user.role as UserRole)) {
      return next(
        ApiError.forbidden(
          `Role '${req.user.role}' is not permitted. Required: ${allowedRoles.join(', ')}`
        )
      );
    }
    next();
  };

export const requireAnyRole =
  (...roles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roles.includes(req.user.role as UserRole)) {
      return next(ApiError.forbidden('Insufficient role'));
    }
    next();
  };

export const requireSelfOrRole =
  (paramName: string, ...roles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(ApiError.unauthorized());
    const isSelf = req.params[paramName] === req.user._id;
    const hasRole = roles.includes(req.user.role as UserRole);
    if (!isSelf && !hasRole) {
      return next(ApiError.forbidden('Access denied'));
    }
    next();
  };

export const isAdmin = requireRole('admin');
export const isDirectorOrAdmin = requireRole('director', 'admin');
export const isManagerOrAbove = requireRole(
  'admin_manager',
  'pedagogical_manager',
  'director',
  'admin'
);
export const isStaff = requireRole(
  'teacher',
  'pedagogical_manager',
  'admin_manager',
  'director',
  'admin'
);
