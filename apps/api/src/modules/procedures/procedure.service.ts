import { Procedure, IProcedure, IProcedureStep, ProcedureStatus } from './procedure.model';
import { ProcedureInstance } from '../instances/instance.model';
import { ApiError } from '../../utils/apiError';
import { notificationService } from '../notifications/notification.service';
import { User } from '../users/user.model';
import { Types } from 'mongoose';

function makeSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[àâä]/g, 'a')
    .replace(/[éèêë]/g, 'e')
    .replace(/[îï]/g, 'i')
    .replace(/[ôö]/g, 'o')
    .replace(/[ùûü]/g, 'u')
    .replace(/[ç]/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const procedureService = {
  async list(filters: {
    department?: string;
    category?: string;
    status?: ProcedureStatus;
    role?: string;
    search?: string;
    tags?: string[];
    page?: number;
    limit?: number;
  }) {
    const { department, category, status = 'published', role, search, tags, page = 1, limit = 20 } = filters;
    const query: Record<string, unknown> = { deletedAt: null, status };

    if (department) query.department = new Types.ObjectId(department);
    if (category) query.category = category;
    if (role) query.applicableRoles = role;
    if (tags?.length) query.tags = { $in: tags };
    if (search) query.$text = { $search: search };

    const skip = (page - 1) * limit;
    const [procedures, total] = await Promise.all([
      Procedure.find(query)
        .populate('department', 'name code')
        .populate('publishedBy', 'firstName lastName')
        .select('-searchVector -steps.formSchema')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Procedure.countDocuments(query),
    ]);

    return { procedures, total };
  },

  async getBySlug(slug: string): Promise<IProcedure> {
    const proc = await Procedure.findOne({ slug, deletedAt: null })
      .populate('department', 'name code')
      .populate('publishedBy', 'firstName lastName')
      .populate('attachedTemplates', 'name type');
    if (!proc) throw ApiError.notFound('Procedure not found');
    return proc;
  },

  async getById(id: string): Promise<IProcedure> {
    const proc = await Procedure.findOne({ _id: id, deletedAt: null })
      .populate('department', 'name code')
      .populate('publishedBy', 'firstName lastName');
    if (!proc) throw ApiError.notFound('Procedure not found');
    return proc;
  },

  async create(data: Partial<IProcedure>, _createdById: string): Promise<IProcedure> {
    const slug = makeSlug(data.title ?? 'procedure');
    const existing = await Procedure.findOne({ slug });
    const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

    const proc = await Procedure.create({
      ...data,
      slug: finalSlug,
      status: 'draft',
      version: 1,
    });
    return proc;
  },

  async update(id: string, data: Partial<IProcedure>): Promise<IProcedure> {
    const proc = await Procedure.findOne({ _id: id, deletedAt: null });
    if (!proc) throw ApiError.notFound('Procedure not found');

    if (proc.status === 'published' && data.steps) {
      (data as Record<string, unknown>).version = proc.version + 1;
    }

    const updated = await Procedure.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
    if (!updated) throw ApiError.notFound('Procedure not found');
    return updated;
  },

  async publish(id: string, publishedById: string): Promise<IProcedure> {
    const proc = await Procedure.findOne({ _id: id, deletedAt: null });
    if (!proc) throw ApiError.notFound('Procedure not found');
    if (proc.steps.length === 0) throw ApiError.badRequest('Cannot publish a procedure with no steps');

    const updated = await Procedure.findByIdAndUpdate(
      id,
      { status: 'published', publishedBy: publishedById, publishedAt: new Date() },
      { new: true }
    );
    return updated!;
  },

  async archive(id: string): Promise<IProcedure> {
    const updated = await Procedure.findByIdAndUpdate(id, { status: 'archived' }, { new: true });
    if (!updated) throw ApiError.notFound('Procedure not found');
    return updated;
  },

  async softDelete(id: string): Promise<void> {
    await Procedure.findByIdAndUpdate(id, { deletedAt: new Date(), status: 'archived' });
  },

  async initiateInstance(procedureId: string, initiatedById: string, subjectId?: string) {
    const proc = await Procedure.findOne({ _id: procedureId, status: 'published', deletedAt: null });
    if (!proc) throw ApiError.notFound('Procedure not found or not published');
    if (proc.steps.length === 0) throw ApiError.badRequest('Procedure has no steps');

    const steps = [...proc.steps].sort((a: IProcedureStep, b: IProcedureStep) => a.order - b.order);
    const firstStep = steps[0];

    const instance = await ProcedureInstance.create({
      procedure: proc._id,
      procedureVersion: proc.version,
      initiatedBy: initiatedById,
      subject: subjectId,
      currentStepOrder: firstStep.order,
      status: 'in_progress',
      participants: [initiatedById, ...(subjectId ? [subjectId] : [])],
      history: [],
      attachments: [],
      generatedDocuments: [],
      dueDate: firstStep.slaHours
        ? new Date(Date.now() + firstStep.slaHours * 60 * 60 * 1000)
        : undefined,
    });

    const actors = await User.find({ role: firstStep.actorRole, isActive: true, deletedAt: null }).select('_id');
    for (const actor of actors) {
      await notificationService.create({
        recipientId: String(actor._id),
        type: 'procedure_action_needed',
        title: `Action requise : ${proc.title}`,
        body: `Une nouvelle procédure "${proc.title}" attend votre action à l'étape "${firstStep.title}".`,
        link: `/instances/${instance._id}`,
        channels: ['in_app', 'email'],
      });
    }

    return instance;
  },

  async advanceInstance(
    instanceId: string,
    actorId: string,
    action: string,
    comment?: string,
    attachments?: string[],
    branchDecision?: number
  ) {
    const instance = await ProcedureInstance.findOne({ _id: instanceId, deletedAt: null });
    if (!instance) throw ApiError.notFound('Instance not found');
    if (['completed', 'rejected', 'cancelled'].includes(instance.status)) {
      throw ApiError.badRequest('Cannot advance a closed instance');
    }

    const proc = await Procedure.findById(instance.procedure);
    if (!proc) throw ApiError.notFound('Procedure not found');

    const steps = [...proc.steps].sort((a: IProcedureStep, b: IProcedureStep) => a.order - b.order);
    const currentStep = steps.find((s) => s.order === instance.currentStepOrder);
    if (!currentStep) throw ApiError.badRequest('Current step not found');

    instance.history.push({
      stepOrder: instance.currentStepOrder,
      actorId: new Types.ObjectId(actorId),
      action,
      comment,
      attachments,
      timestamp: new Date(),
    });

    let nextStepOrder: number | null = null;

    if (currentStep.actionType === 'decision' && branchDecision !== undefined) {
      const branch = currentStep.decisionBranches?.find((b) => b.nextStepOrder === branchDecision);
      nextStepOrder = branch?.nextStepOrder ?? null;
    } else {
      const idx = steps.findIndex((s) => s.order === instance.currentStepOrder);
      nextStepOrder = steps[idx + 1]?.order ?? null;
    }

    if (action === 'reject') {
      instance.status = 'rejected';
    } else if (action === 'cancel') {
      instance.status = 'cancelled';
    } else if (nextStepOrder === null) {
      instance.status = 'completed';
      instance.completedAt = new Date();
    } else {
      instance.currentStepOrder = nextStepOrder;
      instance.status = 'in_progress';

      const nextStep = steps.find((s) => s.order === nextStepOrder);
      if (nextStep) {
        instance.dueDate = nextStep.slaHours
          ? new Date(Date.now() + nextStep.slaHours * 60 * 60 * 1000)
          : undefined;

        const actors = await User.find({ role: nextStep.actorRole, isActive: true }).select('_id');
        for (const actor of actors) {
          await notificationService.create({
            recipientId: String(actor._id),
            type: 'procedure_action_needed',
            title: `Action requise : ${proc.title}`,
            body: `Étape "${nextStep.title}" vous est assignée.`,
            link: `/instances/${instanceId}`,
            channels: ['in_app', 'email'],
          });
        }
      }
    }

    await instance.save();
    return instance;
  },
};
