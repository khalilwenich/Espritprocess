import { Queue, Worker, Job } from 'bullmq';
import nodemailer from 'nodemailer';
import { config } from '../config';
import { logger } from '../utils/logger';

export interface EmailJobData {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const connection = { url: config.redis.url };

export const emailQueue = new Queue<EmailJobData>('email', {
  connection: { host: new URL(config.redis.url).hostname, port: parseInt(new URL(config.redis.url).port || '6379', 10) },
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

const transporter = nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: config.smtp.port === 465,
  auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
});

export const startEmailWorker = (): void => {
  const worker = new Worker<EmailJobData>(
    'email',
    async (job: Job<EmailJobData>) => {
      const { to, subject, html, text } = job.data;
      await transporter.sendMail({
        from: config.smtp.from,
        to,
        subject,
        html,
        text: text ?? html.replace(/<[^>]+>/g, ''),
      });
      logger.info(`Email sent to ${to}: ${subject}`);
    },
    {
      connection: {
        host: new URL(config.redis.url).hostname,
        port: parseInt(new URL(config.redis.url).port || '6379', 10),
      },
      concurrency: 5,
    }
  );

  worker.on('failed', (job, err) => {
    logger.error(`Email job ${job?.id} failed:`, err);
  });
};

export const sendEmail = async (data: EmailJobData): Promise<void> => {
  await emailQueue.add('send', data, { priority: 1 });
};
