// lib/notifications.js
import { EventEmitter } from 'events';
import { executeQuery } from './db';

class NotificationBroker extends EventEmitter {
  async send(userId, message) {
    try {
      // Save notification to database first
      const result = await executeQuery(
        'INSERT INTO Notifications (UserId, Message, IsRead, CreatedAt) OUTPUT INSERTED.Id VALUES (@userId, @message, 0, GETDATE())',
        { userId, message }
      );
      
      const newNotification = {
        Id: result.recordset[0].Id,
        UserId: userId,
        Message: message,
        IsRead: false,
        CreatedAt: new Date()
      };

      // Emit event to any open SSE connections
      this.emit('new-notification', { userId, notification: newNotification });
      return newNotification;
    } catch (err) {
      console.error('Failed to create notification:', err);
    }
  }
}

// Ensure singleton in Next.js hot-reload environment
global.notificationBroker = global.notificationBroker || new NotificationBroker();
export const notificationBroker = global.notificationBroker;
