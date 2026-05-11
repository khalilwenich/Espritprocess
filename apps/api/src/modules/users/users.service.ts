import { User, IUser, UserRole } from './user.model';
import { ApiError } from '../../utils/apiError';
import bcrypt from 'bcryptjs';
import { config } from '../../config';
import { Types } from 'mongoose';

export interface UserFilters {
  role?: UserRole;
  department?: string;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export const usersService = {
  async findAll(filters: UserFilters) {
    const { role, department, isActive, search, page = 1, limit = 20 } = filters;
    const query: Record<string, unknown> = { deletedAt: null };

    if (role) query.role = role;
    if (department) query.department = new Types.ObjectId(department);
    if (typeof isActive === 'boolean') query.isActive = isActive;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password -refreshTokens -twoFactorSecret')
        .populate('department', 'name code')
        .populate('classGroup', 'name')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      User.countDocuments(query),
    ]);

    return { users, total };
  },

  async findById(id: string): Promise<IUser> {
    const user = await User.findOne({ _id: id, deletedAt: null })
      .select('-password -refreshTokens -twoFactorSecret')
      .populate('department', 'name code')
      .populate('parentOf', 'firstName lastName email studentId');

    if (!user) throw ApiError.notFound('User not found');
    return user;
  },

  async update(id: string, data: Partial<IUser>, requestorId: string, requestorRole: UserRole): Promise<IUser> {
    const user = await User.findOne({ _id: id, deletedAt: null });
    if (!user) throw ApiError.notFound('User not found');

    const restrictedFields = ['password', 'refreshTokens', 'twoFactorSecret', 'emailVerified'];
    const adminOnlyFields = ['role', 'isActive', 'department'];

    for (const field of restrictedFields) {
      delete (data as Record<string, unknown>)[field];
    }

    if (!['admin', 'director', 'admin_manager'].includes(requestorRole)) {
      for (const field of adminOnlyFields) {
        delete (data as Record<string, unknown>)[field];
      }
    }

    const updated = await User.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true })
      .select('-password -refreshTokens -twoFactorSecret');

    if (!updated) throw ApiError.notFound('User not found');
    return updated;
  },

  async deactivate(id: string): Promise<void> {
    const user = await User.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );
    if (!user) throw ApiError.notFound('User not found');
  },

  async softDelete(id: string): Promise<void> {
    const user = await User.findByIdAndUpdate(id, { deletedAt: new Date(), isActive: false });
    if (!user) throw ApiError.notFound('User not found');
  },

  async resetUserPassword(id: string, newPassword: string): Promise<void> {
    const hashed = await bcrypt.hash(newPassword, config.security.bcryptRounds);
    const user = await User.findByIdAndUpdate(id, {
      password: hashed,
      $set: { refreshTokens: [] },
    });
    if (!user) throw ApiError.notFound('User not found');
  },

  async bulkImport(rows: Array<Record<string, string>>, defaultPassword: string): Promise<{ created: number; errors: string[] }> {
    let created = 0;
    const errors: string[] = [];
    const hashed = await bcrypt.hash(defaultPassword, config.security.bcryptRounds);

    for (const row of rows) {
      try {
        await User.create({
          email: row.email?.toLowerCase(),
          password: hashed,
          firstName: row.firstName,
          lastName: row.lastName,
          role: row.role as UserRole,
          phone: row.phone || '',
          studentId: row.studentId,
        });
        created++;
      } catch (err: unknown) {
        errors.push(`Row ${row.email}: ${(err as Error).message}`);
      }
    }

    return { created, errors };
  },
};
