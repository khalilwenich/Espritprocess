import { Response } from 'express';

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const sendSuccess = <T>(
  res: Response,
  data: T,
  statusCode = 200,
  meta?: PaginationMeta
) => {
  const payload: Record<string, unknown> = { data };
  if (meta) payload.meta = meta;
  res.status(statusCode).json(payload);
};

export const sendError = (
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  details?: unknown
) => {
  const payload: Record<string, unknown> = { error: { code, message } };
  if (details) payload.error = { ...(payload.error as object), details };
  res.status(statusCode).json(payload);
};

export const paginate = (page: number, limit: number, total: number): PaginationMeta => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});
