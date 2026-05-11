import { Router } from 'express';
import { usersController } from './users.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { requireRole, requireSelfOrRole, isAdmin } from '../../middlewares/rbac.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { auditLog } from '../../middlewares/audit.middleware';

const router = Router();

router.use(authenticate);

router.get('/me', asyncHandler(usersController.getMe));
router.patch('/me', asyncHandler(usersController.updateMe));

router.get('/', requireRole('admin', 'director', 'admin_manager'), asyncHandler(usersController.list));
router.get('/:id', requireSelfOrRole('id', 'admin', 'director', 'admin_manager'), asyncHandler(usersController.getById));
router.patch('/:id', requireSelfOrRole('id', 'admin', 'admin_manager'), asyncHandler(usersController.update));
router.patch(
  '/:id/deactivate',
  isAdmin,
  auditLog('DEACTIVATE_USER', 'User'),
  asyncHandler(usersController.deactivate)
);
router.delete(
  '/:id',
  isAdmin,
  auditLog('DELETE_USER', 'User'),
  asyncHandler(usersController.delete)
);
router.post(
  '/:id/reset-password',
  isAdmin,
  auditLog('RESET_USER_PASSWORD', 'User'),
  asyncHandler(usersController.resetPassword)
);

export default router;
