import { Notification, INotification, NotificationType, NotificationChannel } from './notification.model';
import { emitToUser } from '../../sockets';
import { sendEmail } from '../../jobs/emailQueue';
import { User } from '../users/user.model';
import { logger } from '../../utils/logger';

export interface CreateNotificationDto {
  recipientId: string;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  channels?: NotificationChannel[];
}

export const notificationService = {
  async create(dto: CreateNotificationDto): Promise<INotification> {
    const channels = dto.channels ?? ['in_app'];
    const notification = await Notification.create({
      recipient: dto.recipientId,
      type: dto.type,
      title: dto.title,
      body: dto.body,
      link: dto.link,
      channels,
    });

    if (channels.includes('in_app')) {
      emitToUser(dto.recipientId, 'notification:new', {
        id: notification._id,
        type: notification.type,
        title: notification.title,
        body: notification.body,
        link: notification.link,
        createdAt: notification.createdAt,
      });
    }

    if (channels.includes('email')) {
      const user = await User.findById(dto.recipientId).select('email firstName');
      if (user) {
        await sendEmail({
          to: user.email,
          subject: dto.title,
          html: `<p>Bonjour ${user.firstName},</p><p>${dto.body}</p>${dto.link ? `<p><a href="${dto.link}">Voir le détail</a></p>` : ''}`,
        }).catch((err) => logger.error('Failed to queue email notification:', err));
      }
    }

    return notification;
  },

  async getUserNotifications(userId: string, unreadOnly = false) {
    const query: Record<string, unknown> = { recipient: userId, deletedAt: null };
    if (unreadOnly) query.read = false;

    return Notification.find(query).sort({ createdAt: -1 }).limit(50);
  },

  async markRead(notificationId: string, userId: string): Promise<void> {
    await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: userId },
      { read: true, readAt: new Date() }
    );
  },

  async markAllRead(userId: string): Promise<void> {
    await Notification.updateMany(
      { recipient: userId, read: false },
      { read: true, readAt: new Date() }
    );
  },

  async getUnreadCount(userId: string): Promise<number> {
    return Notification.countDocuments({ recipient: userId, read: false, deletedAt: null });
  },
};
