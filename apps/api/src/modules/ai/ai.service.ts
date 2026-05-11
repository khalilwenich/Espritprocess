import OpenAI from 'openai';
import { config } from '../../config';
import { logger } from '../../utils/logger';
import { Procedure } from '../procedures/procedure.model';
import { AIConversation } from './aiConversation.model';
import { ApiError } from '../../utils/apiError';
import { getRedis } from '../../config/redis';

const AI_RATE_LIMIT_STUDENT = 30;
const AI_RATE_LIMIT_STAFF = 100;
const AI_RATE_LIMIT_WINDOW = 24 * 60 * 60;

const CANNED_REFUSAL = {
  fr: "Je ne peux vous répondre que sur les procédures et l'environnement académique d'ESPRIT.",
  en: "I can only help with ESPRIT's academic procedures and environment.",
  ar: 'يمكنني مساعدتك فقط بشأن إجراءات وبيئة جامعة إسبري الأكاديمية.',
};

// xAI Grok client
const grokClient = new OpenAI({
  apiKey: config.ai.grokApiKey || 'placeholder',
  baseURL: config.ai.grokApiUrl,
});

// OpenAI fallback client
const openaiClient = new OpenAI({
  apiKey: config.ai.openaiApiKey || 'placeholder',
});

// Essaie plusieurs noms de modèles Grok dans l'ordre
const GROK_MODELS = ['grok-3', 'grok-2-1212', 'grok-2'];

export const aiService = {
  // Non-bloquant : si Redis est down, on laisse passer la requête
  async checkRateLimit(userId: string, role: string): Promise<void> {
    try {
      const redis = getRedis();
      const key = `ai:rl:${userId}`;
      const limit = ['student', 'parent'].includes(role)
        ? AI_RATE_LIMIT_STUDENT
        : AI_RATE_LIMIT_STAFF;

      const count = await redis.incr(key);
      if (count === 1) await redis.expire(key, AI_RATE_LIMIT_WINDOW);
      if (count > limit) {
        throw ApiError.tooManyRequests(`Limite journalière de l'assistant IA atteinte (${limit} questions)`);
      }
    } catch (err) {
      if (err instanceof ApiError) throw err;
      // Redis indisponible → on laisse passer sans bloquer
      logger.warn('Redis unavailable for AI rate limiting — allowing request');
    }
  },

  // Classifier : si OpenAI est absent, on accepte la question par défaut
  async classifyQuestion(question: string): Promise<boolean> {
    if (!config.ai.openaiApiKey) return true;

    try {
      const response = await openaiClient.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'You are a classifier. Answer ONLY with YES or NO. YES means the question is about university academic procedures, administrative processes, student life, or the academic environment. NO means it is about anything else.',
          },
          { role: 'user', content: question },
        ],
        max_tokens: 5,
        temperature: 0,
      });

      const answer = response.choices[0]?.message.content?.trim().toUpperCase();
      return answer === 'YES';
    } catch (err) {
      logger.warn('Classifier failed, defaulting to allow:', err);
      return true;
    }
  },

  // Récupère le contexte — fallback regex si l'index text n'existe pas
  async retrieveContext(
    question: string,
    departmentId?: string
  ): Promise<{
    chunks: string;
    sources: Array<{ procedureId: string; title: string; url: string; relevanceScore: number }>;
  }> {
    let searchResults;

    const baseFilter = {
      status: 'published',
      deletedAt: null,
      ...(departmentId ? { department: departmentId } : {}),
    };

    try {
      // Tentative avec l'index full-text MongoDB
      searchResults = await Procedure.find(
        { ...baseFilter, $text: { $search: question } },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .limit(5)
        .select('title slug description steps category tags');
    } catch {
      // Fallback regex si l'index text n'est pas encore créé
      logger.warn('Text index unavailable, falling back to regex search');
      const words = question
        .split(/\s+/)
        .filter((w) => w.length > 2)
        .slice(0, 5);
      const regexPattern = words.join('|');
      searchResults = await Procedure.find({
        ...baseFilter,
        $or: [
          { title: { $regex: regexPattern, $options: 'i' } },
          { description: { $regex: regexPattern, $options: 'i' } },
          { tags: { $regex: regexPattern, $options: 'i' } },
          { category: { $regex: regexPattern, $options: 'i' } },
        ],
      })
        .limit(5)
        .select('title slug description steps category tags');
    }

    const sources = searchResults.map((p) => ({
      procedureId: String(p._id),
      title: p.title,
      url: `/procedures/${p.slug}`,
      relevanceScore: 0.8,
    }));

    const chunks = searchResults
      .map((p) => {
        const stepsText = p.steps
          .map((s) => `Étape ${s.order}: ${s.title} — ${s.description}`)
          .join('\n');
        return `## ${p.title} (${p.category})\n${p.description}\n\nÉtapes:\n${stepsText}`;
      })
      .join('\n\n---\n\n');

    return { chunks, sources };
  },

  async generateAnswer(
    question: string,
    chunks: string,
    userRole: string,
    language: string
  ): Promise<string> {
    const refusal = CANNED_REFUSAL[language as keyof typeof CANNED_REFUSAL] ?? CANNED_REFUSAL.fr;

    const systemPrompt = `Tu es l'assistant procédures de l'université ESPRIT. Tu réponds UNIQUEMENT aux questions sur les procédures administratives, les processus académiques et l'environnement universitaire d'ESPRIT. Réponds dans la langue de l'utilisateur (français/arabe/anglais). Cite toujours la procédure source. Si la question est hors-sujet ou si tu ne trouves pas d'information pertinente dans le contexte fourni, réponds exactement : "${refusal}". N'invente jamais d'informations absentes du contexte.

Rôle de l'utilisateur : ${userRole}

Contexte récupéré :
${chunks || 'Aucune procédure trouvée pour cette question.'}`;

    const tryGenerate = async (client: OpenAI, model: string): Promise<string> => {
      const response = await client.chat.completions.create({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question },
        ],
        max_tokens: 1024,
        temperature: 0.3,
      });
      return response.choices[0]?.message.content?.trim() ?? refusal;
    };

    // 1. Essayer Grok (plusieurs noms de modèles)
    if (config.ai.grokApiKey) {
      for (const model of GROK_MODELS) {
        try {
          const answer = await tryGenerate(grokClient, model);
          logger.info(`AI answer generated via Grok model: ${model}`);
          return answer;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          // Modèle non trouvé → essayer le suivant
          if (msg.includes('model') || msg.includes('404') || msg.includes('not found')) {
            logger.warn(`Grok model '${model}' unavailable, trying next...`);
            continue;
          }
          logger.warn(`Grok error with model '${model}':`, msg);
          break;
        }
      }
    }

    // 2. Fallback OpenAI
    if (config.ai.openaiApiKey) {
      try {
        const answer = await tryGenerate(openaiClient, 'gpt-4o-mini');
        logger.info('AI answer generated via OpenAI fallback');
        return answer;
      } catch (err) {
        logger.error('OpenAI fallback failed:', err);
      }
    }

    // 3. Réponse locale basée sur le contexte (aucune API disponible)
    if (chunks) {
      return `Voici ce que j'ai trouvé dans nos procédures :\n\n${chunks.slice(0, 800)}...\n\n*(Réponse basée sur la base documentaire locale — assistant IA temporairement indisponible)*`;
    }

    return `${refusal}\n\n*(Assistant IA temporairement indisponible — vérifiez votre clé GROK_API_KEY dans le fichier .env)*`;
  },

  async chat(
    userId: string,
    role: string,
    language: string,
    question: string,
    conversationId?: string,
    departmentId?: string
  ) {
    await this.checkRateLimit(userId, role);

    const isOnTopic = await this.classifyQuestion(question);
    if (!isOnTopic) {
      const refusal = CANNED_REFUSAL[language as keyof typeof CANNED_REFUSAL] ?? CANNED_REFUSAL.fr;
      return { answer: refusal, sources: [], conversationId };
    }

    const { chunks, sources } = await this.retrieveContext(question, departmentId);
    const answer = await this.generateAnswer(question, chunks, role, language);

    let conversation;
    if (conversationId) {
      conversation = await AIConversation.findByIdAndUpdate(
        conversationId,
        {
          $push: {
            messages: {
              $each: [
                { role: 'user', content: question, timestamp: new Date() },
                { role: 'assistant', content: answer, sources, timestamp: new Date() },
              ],
            },
          },
        },
        { new: true }
      );
    } else {
      conversation = await AIConversation.create({
        user: userId,
        messages: [
          { role: 'user', content: question, timestamp: new Date() },
          { role: 'assistant', content: answer, sources, timestamp: new Date() },
        ],
      });
    }

    return { answer, sources, conversationId: String(conversation!._id) };
  },

  async submitFeedback(conversationId: string, userId: string, helpful: boolean, comment?: string) {
    await AIConversation.findOneAndUpdate(
      { _id: conversationId, user: userId },
      { feedback: { helpful, comment } }
    );
  },
};
