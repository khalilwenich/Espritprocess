import { Router } from 'express';
import { Department } from './department.model';
import { authenticate } from '../../middlewares/auth.middleware';
import { isAdmin, isManagerOrAbove } from '../../middlewares/rbac.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { ApiError } from '../../utils/apiError';
import { auditLog } from '../../middlewares/audit.middleware';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(async (_req, res) => {
  const departments = await Department.find({ deletedAt: null })
    .populate('head', 'firstName lastName email')
    .sort({ name: 1 });
  sendSuccess(res, departments);
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const dept = await Department.findOne({ _id: req.params.id, deletedAt: null })
    .populate('head', 'firstName lastName email')
    .populate('members', 'firstName lastName email role');
  if (!dept) throw ApiError.notFound('Department not found');
  sendSuccess(res, dept);
}));

router.post(
  '/',
  isAdmin,
  auditLog('CREATE_DEPARTMENT', 'Department'),
  asyncHandler(async (req, res) => {
    const dept = await Department.create(req.body);
    sendSuccess(res, dept, 201);
  })
);

router.patch(
  '/:id',
  isManagerOrAbove,
  auditLog('UPDATE_DEPARTMENT', 'Department'),
  asyncHandler(async (req, res) => {
    const dept = await Department.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!dept) throw ApiError.notFound('Department not found');
    sendSuccess(res, dept);
  })
);

router.delete(
  '/:id',
  isAdmin,
  auditLog('DELETE_DEPARTMENT', 'Department'),
  asyncHandler(async (req, res) => {
    await Department.findByIdAndUpdate(req.params.id, { deletedAt: new Date() });
    sendSuccess(res, { message: 'Department deleted' });
  })
);

export default router;
