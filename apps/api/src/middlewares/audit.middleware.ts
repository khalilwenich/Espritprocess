import { Request, Response, NextFunction } from 'express';
import { AuditLog } from '../modules/analytics/auditLog.model';
import { logger } from '../utils/logger';

export const auditLog =
  (action: string, resource: string) =>
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      await AuditLog.create({
        userId: req.user?._id,
        action,
        resource,
        resourceId: req.params.id || req.params.userId || undefined,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        metadata: { body: sanitizeBody(req.body) },
      });
    } catch (err) {
      logger.error('Audit log failed:', err);
    }
    next();
  };

const sensitiveFields = ['password', 'token', 'secret', 'twoFactorSecret'];

const sanitizeBody = (body: Record<string, unknown>): Record<string, unknown> => {
  const sanitized = { ...body };
  for (const field of sensitiveFields) {
    if (field in sanitized) sanitized[field] = '[REDACTED]';
  }
  return sanitized;
};
