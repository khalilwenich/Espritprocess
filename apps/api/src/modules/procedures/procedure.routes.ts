import { Router } from 'express';
import { procedureService } from './procedure.service';
import { authenticate } from '../../middlewares/auth.middleware';
import { requireRole, isManagerOrAbove } from '../../middlewares/rbac.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess, paginate } from '../../utils/response';
import { auditLog } from '../../middlewares/audit.middleware';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const page = parseInt(String(req.query.page ?? '1'), 10);
  const limit = Math.min(parseInt(String(req.query.limit ?? '20'), 10), 100);
  const { procedures, total } = await procedureService.list({
    department: req.query.department as string,
    category: req.query.category as string,
    status: req.query.status as 'published' | 'draft' | 'archived',
    role: req.query.role as string,
    search: req.query.search as string,
    tags: req.query.tags ? String(req.query.tags).split(',') : undefined,
    page,
    limit,
  });
  sendSuccess(res, procedures, 200, paginate(page, limit, total));
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const proc = await procedureService.getById(req.params.id);
  sendSuccess(res, proc);
}));

router.get('/slug/:slug', asyncHandler(async (req, res) => {
  const proc = await procedureService.getBySlug(req.params.slug);
  sendSuccess(res, proc);
}));

router.post(
  '/',
  isManagerOrAbove,
  auditLog('CREATE_PROCEDURE', 'Procedure'),
  asyncHandler(async (req, res) => {
    const proc = await procedureService.create(req.body, req.user!._id);
    sendSuccess(res, proc, 201);
  })
);

router.patch(
  '/:id',
  isManagerOrAbove,
  auditLog('UPDATE_PROCEDURE', 'Procedure'),
  asyncHandler(async (req, res) => {
    const proc = await procedureService.update(req.params.id, req.body);
    sendSuccess(res, proc);
  })
);

router.post(
  '/:id/publish',
  requireRole('admin', 'director', 'admin_manager'),
  auditLog('PUBLISH_PROCEDURE', 'Procedure'),
  asyncHandler(async (req, res) => {
    const proc = await procedureService.publish(req.params.id, req.user!._id);
    sendSuccess(res, proc);
  })
);

router.post(
  '/:id/archive',
  requireRole('admin', 'director'),
  auditLog('ARCHIVE_PROCEDURE', 'Procedure'),
  asyncHandler(async (req, res) => {
    const proc = await procedureService.archive(req.params.id);
    sendSuccess(res, proc);
  })
);

router.post(
  '/:id/initiate',
  auditLog('INITIATE_PROCEDURE', 'ProcedureInstance'),
  asyncHandler(async (req, res) => {
    const instance = await procedureService.initiateInstance(
      req.params.id,
      req.user!._id,
      req.body.subjectId
    );
    sendSuccess(res, instance, 201);
  })
);

export default router;
