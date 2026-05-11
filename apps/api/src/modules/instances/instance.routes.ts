import { Router } from 'express';
import { ProcedureInstance } from './instance.model';
import { procedureService } from '../procedures/procedure.service';
import { authenticate } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess, paginate } from '../../utils/response';
import { uploadMultiple } from '../../middlewares/upload.middleware';
import { auditLog } from '../../middlewares/audit.middleware';
import { ApiError } from '../../utils/apiError';
import { Types } from 'mongoose';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const page = parseInt(String(req.query.page ?? '1'), 10);
  const limit = Math.min(parseInt(String(req.query.limit ?? '20'), 10), 100);
  const query: Record<string, unknown> = { deletedAt: null };

  const isManager = ['admin', 'director', 'admin_manager', 'pedagogical_manager'].includes(req.user!.role);

  if (!isManager) {
    query.$or = [
      { initiatedBy: new Types.ObjectId(req.user!._id) },
      { participants: new Types.ObjectId(req.user!._id) },
    ];
  }

  if (req.query.status) query.status = req.query.status;
  if (req.query.procedure) query.procedure = new Types.ObjectId(req.query.procedure as string);

  const skip = (page - 1) * limit;
  const [instances, total] = await Promise.all([
    ProcedureInstance.find(query)
      .populate('procedure', 'title slug category department')
      .populate('initiatedBy', 'firstName lastName email role')
      .populate('subject', 'firstName lastName email studentId')
      .skip(skip)
      .limit(limit)
      .sort({ updatedAt: -1 }),
    ProcedureInstance.countDocuments(query),
  ]);

  sendSuccess(res, instances, 200, paginate(page, limit, total));
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const instance = await ProcedureInstance.findOne({ _id: req.params.id, deletedAt: null })
    .populate('procedure')
    .populate('initiatedBy', 'firstName lastName email role avatar')
    .populate('subject', 'firstName lastName email studentId')
    .populate('participants', 'firstName lastName email role avatar')
    .populate('history.actorId', 'firstName lastName role');

  if (!instance) throw ApiError.notFound('Instance not found');

  const isParticipant = instance.participants.some((p) => String(p) === req.user!._id);
  const isManager = ['admin', 'director', 'admin_manager', 'pedagogical_manager'].includes(req.user!.role);
  if (!isParticipant && !isManager) throw ApiError.forbidden();

  sendSuccess(res, instance);
}));

router.post(
  '/:id/advance',
  auditLog('ADVANCE_INSTANCE', 'ProcedureInstance'),
  asyncHandler(async (req, res) => {
    const { action, comment, attachments, branchDecision } = req.body;
    const instance = await procedureService.advanceInstance(
      req.params.id,
      req.user!._id,
      action,
      comment,
      attachments,
      branchDecision
    );
    sendSuccess(res, instance);
  })
);

router.post(
  '/:id/cancel',
  asyncHandler(async (req, res) => {
    const instance = await procedureService.advanceInstance(
      req.params.id,
      req.user!._id,
      'cancel',
      req.body.reason
    );
    sendSuccess(res, instance);
  })
);

export default router;
