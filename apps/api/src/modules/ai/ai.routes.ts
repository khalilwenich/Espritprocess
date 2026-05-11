import { Router } from 'express';
import { aiService } from './ai.service';
import { authenticate } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { z } from 'zod';
import { validate } from '../../middlewares/validate.middleware';

const router = Router();
router.use(authenticate);

const chatSchema = z.object({
  question: z.string().min(1).max(1000),
  conversationId: z.string().optional(),
  language: z.enum(['fr', 'ar', 'en']).default('fr'),
});

router.post('/chat', validate(chatSchema), asyncHandler(async (req, res) => {
  const { question, conversationId, language } = req.body;
  const result = await aiService.chat(
    req.user!._id,
    req.user!.role,
    language,
    question,
    conversationId
  );
  sendSuccess(res, result);
}));

router.post('/feedback', asyncHandler(async (req, res) => {
  const { conversationId, helpful, comment } = req.body;
  await aiService.submitFeedback(conversationId, req.user!._id, helpful, comment);
  sendSuccess(res, { message: 'Feedback recorded' });
}));

router.get('/conversations', asyncHandler(async (req, res) => {
  const { AIConversation } = await import('./aiConversation.model');
  const convs = await AIConversation.find({ user: req.user!._id, deletedAt: null })
    .select('messages feedback createdAt updatedAt')
    .sort({ updatedAt: -1 })
    .limit(20);
  sendSuccess(res, convs);
}));

export default router;
