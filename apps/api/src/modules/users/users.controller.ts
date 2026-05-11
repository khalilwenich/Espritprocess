import { Request, Response } from 'express';
import { usersService } from './users.service';
import { sendSuccess, paginate } from '../../utils/response';
import { UserRole } from './user.model';

export const usersController = {
  async list(req: Request, res: Response): Promise<void> {
    const page = parseInt(String(req.query.page ?? '1'), 10);
    const limit = Math.min(parseInt(String(req.query.limit ?? '20'), 10), 100);

    const { users, total } = await usersService.findAll({
      role: req.query.role as UserRole,
      department: req.query.department as string,
      isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      search: req.query.search as string,
      page,
      limit,
    });

    sendSuccess(res, users, 200, paginate(page, limit, total));
  },

  async getById(req: Request, res: Response): Promise<void> {
    const user = await usersService.findById(req.params.id);
    sendSuccess(res, user);
  },

  async getMe(req: Request, res: Response): Promise<void> {
    const user = await usersService.findById(req.user!._id);
    sendSuccess(res, user);
  },

  async update(req: Request, res: Response): Promise<void> {
    const user = await usersService.update(
      req.params.id,
      req.body,
      req.user!._id,
      req.user!.role as UserRole
    );
    sendSuccess(res, user);
  },

  async updateMe(req: Request, res: Response): Promise<void> {
    const user = await usersService.update(
      req.user!._id,
      req.body,
      req.user!._id,
      req.user!.role as UserRole
    );
    sendSuccess(res, user);
  },

  async deactivate(req: Request, res: Response): Promise<void> {
    await usersService.deactivate(req.params.id);
    sendSuccess(res, { message: 'User deactivated' });
  },

  async delete(req: Request, res: Response): Promise<void> {
    await usersService.softDelete(req.params.id);
    sendSuccess(res, { message: 'User deleted' });
  },

  async resetPassword(req: Request, res: Response): Promise<void> {
    await usersService.resetUserPassword(req.params.id, req.body.newPassword);
    sendSuccess(res, { message: 'Password reset' });
  },
};
